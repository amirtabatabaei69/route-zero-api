import { StatusCodes } from 'http-status-codes';
import type { Request, Response } from 'express';
import { User } from '../user/user.model';
import { asyncHandler } from '../utils/asyncHandler';
import { ForbiddenError, NotFoundError, PasswordChangeRequiredError, UnauthorizedError } from '../utils/errors';
import { CognitoService } from './cognito.service';
import { verifyCognitoIdToken } from '../utils/cognito-jwt';
import { IOrganization, Organization } from '../organization/organization.model';
import { Invitation } from '../invitation/invitation.model';
import { LoginSchemaType, RegisterSchemaType, SetPasswordSchemaType } from './auth.schema';

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_USERNAME_COOKIE_NAME = 'refreshUsername';
const ACCESS_COOKIE_NAME = 'accessToken';

const cookieOptions = {
  httpOnly: true as const,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export const handleLogin = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.validatedBody as LoginSchemaType;
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const cognitoResult = await CognitoService.authenticateUser(normalizedEmail, password);
    const tokenPayload = await verifyCognitoIdToken(cognitoResult.idToken);

    const user = await User.findOne({ cognitoId: tokenPayload.sub });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'Account not found. Contact your administrator.' },
      });
    }

    // Platform admins skip org check
    if (!user.isPlatformAdmin) {
      const organization = await Organization.findById(user.organizationId);
      if (!organization || organization.subscriptionStatus === 'canceled') {
        return res.status(403).json({
          success: false,
          error: { code: 'ORG_INACTIVE', message: 'Organization is not active.' },
        });
      }
    }

    user.lastLoginAt = new Date();
    await user.save();

    const cognitoUsername = tokenPayload['cognito:username'];

    res.cookie(ACCESS_COOKIE_NAME, cognitoResult.accessToken, {
      ...cookieOptions,
      maxAge: cognitoResult.expiresIn * 1000,
    });
    res.cookie(REFRESH_COOKIE_NAME, cognitoResult.refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.cookie(REFRESH_USERNAME_COOKIE_NAME, cognitoUsername, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isPlatformAdmin: user.isPlatformAdmin,
        organizationId: user.organizationId,
      },
    });
  } catch (err: any) {
    console.error('Login failed:', err);

    if (err instanceof PasswordChangeRequiredError) {
      return res.status(err.statusCode).json({
        error: err.code,
        message: err.message,
        session: err.session,
      });
    }

    const code = err.code || err.name || 'LOGIN_FAILED';
    const message =
      code === 'USER_NOT_FOUND' || code === 'INVALID_CREDENTIALS'
        ? 'Invalid email or password'
        : err.message || 'Login failed. Please try again.';

    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      error: { code, message },
    });
  }
});

export const handleRegister = asyncHandler(async (req: Request, res: Response) => {
  const { email, name, token } = req.validatedBody as RegisterSchemaType;
  const normalizedEmail = email.trim().toLowerCase();

  try {
    // Check for existing user
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: { code: 'USER_EXISTS', message: 'User already exists' },
      });
    }

    // Validate invitation
    const invitation = await Invitation.findOne({
      token,
      email: normalizedEmail,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    }).populate<{ organizationId: IOrganization }>('organizationId');

    if (!invitation) {
      return res.status(403).json({
        success: false,
        error: { code: 'INVALID_INVITATION', message: 'Invalid or expired invitation' },
      });
    }

    const organization = invitation.organizationId;
    if (organization.subscriptionStatus === 'canceled') {
      return res.status(403).json({
        success: false,
        error: { code: 'ORG_INACTIVE', message: 'Organization is not active' },
      });
    }

    // Create user in Cognito (sends temp password email)
    const cognitoResult = await CognitoService.adminCreateUser(normalizedEmail);

    const subAttr = cognitoResult.User?.Attributes?.find((attr) => attr.Name === 'sub');
    const cognitoId = subAttr?.Value;

    if (!cognitoId) {
      throw new Error('Failed to get Cognito user ID');
    }

    // Create user in database
    const newUser = await User.create({
      cognitoId,
      email: normalizedEmail,
      name,
      organizationId: organization._id,
      role: invitation.role,
      status: 'invited',
      invitedBy: invitation.invitedBy,
      invitedAt: invitation.createdAt,
    });

    // Update invitation status
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();

    // If this is the first OWNER, set them as org owner
    if (invitation.role === 'OWNER' && !organization.ownerId) {
      await Organization.findByIdAndUpdate(organization._id, {
        $set: { ownerId: newUser._id },
      });
    }

    res.status(201).json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
      message: 'Registration successful. Check your email for temporary password.',
    });
  } catch (err: any) {
    console.error('User register failed:', err);
    const code = err.code || err.name || 'REGISTER_FAILED';
    const message = err.message || 'Failed to register user';
    return res.status(500).json({ success: false, error: { code, message } });
  }
});

export const handleSetFirstTimePassword = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, session } = req.validatedBody as SetPasswordSchemaType;

  const result = await CognitoService.completeNewPasswordChallenge(email, password, session);

  // Update user status to active
  await User.findOneAndUpdate({ email: email.toLowerCase() }, { $set: { status: 'active' } });

  return res.status(StatusCodes.OK).json({
    success: true,
    message: 'Password set successfully',
    ...result,
  });
});

export const handleRefreshToken = asyncHandler(async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME];
    const refreshUsername = req.cookies[REFRESH_USERNAME_COOKIE_NAME];

    if (!refreshToken || !refreshUsername) {
      return res.status(401).json({
        success: false,
        error: { code: 'TOKEN_MISSING', message: 'No refresh token found' },
      });
    }

    const cognitoResult = await CognitoService.refreshToken(refreshToken, refreshUsername);

    res.cookie(ACCESS_COOKIE_NAME, cognitoResult.accessToken, {
      ...cookieOptions,
      maxAge: cognitoResult.expiresIn * 1000,
    });

    res.status(200).json({
      success: true,
      message: 'Access token refreshed successfully',
      meta: { expiresIn: cognitoResult.expiresIn },
    });
  } catch (err: any) {
    console.error('Refresh token failed:', err);
    const code = err.code || err.name || 'COGNITO_ERROR';
    const message = err.message || 'Failed to refresh session';
    return res.status(401).json({ success: false, error: { code, message } });
  }
});

export const handleGetCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new UnauthorizedError('Not authenticated');
  }

  const user = await User.findOne({ cognitoId: req.user.sub }).select(
    'id email name role createdAt organizationId isPlatformAdmin'
  );

  if (!user) {
    throw new UnauthorizedError('User not found');
  }

  res.status(StatusCodes.OK).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
      organizationId: user.organizationId,
      isPlatformAdmin: user.isPlatformAdmin,
    },
  });
});

export const handleLogout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(ACCESS_COOKIE_NAME, { path: '/' });
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
  res.clearCookie(REFRESH_USERNAME_COOKIE_NAME, { path: '/' });
  res.status(StatusCodes.OK).json({ message: 'Logged out' });
});