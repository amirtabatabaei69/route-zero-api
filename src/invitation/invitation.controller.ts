import { asyncHandler } from '../utils/asyncHandler';
import type { Request, Response } from 'express';
import crypto from 'crypto';

import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors';
import { Invitation } from './invitation.model';
import { StatusCodes } from 'http-status-codes';
import { User } from '../user/user.model';
import { IOrganization, Organization } from '../organization/organization.model';
import { CreateInvitationSchemaType, InvitationIdParamSchemaType, VerifyTokenSchemaType } from './invitation.schema';


import { sendEmail } from '../services/email/email.service';
import { render } from '@react-email/render';
import InvitationEmail from '../services/email/templates/invitation.template';

export const handleCreateInvitation = asyncHandler(async (req: Request, res: Response) => {
  const { email, role } = req.validatedBody as CreateInvitationSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  const { organizationId, sub } = req.user;

  const inviter = await User.findOne({ cognitoId: sub });
  if (!inviter) {
    throw new UnauthorizedError('User not found');
  }

  const organization = await Organization.findById(organizationId);
  if (!organization || organization.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  if (organization.subscriptionStatus === 'canceled') {
    throw new ForbiddenError('Organization subscription is not active');
  }

  // Check user limits
  const currentUserCount = await User.countDocuments({ organizationId });
  if (currentUserCount >= organization.limits.maxUsers) {
    throw new ForbiddenError(
      `Organization has reached maximum user limit (${organization.limits.maxUsers})`
    );
  }

  // Check for existing user with this email in the org
  const existingUser = await User.findOne({
    email: email.toLowerCase(),
    organizationId,
  });

  if (existingUser) {
    throw new ConflictError('User with this email already exists in the organization');
  }

  const existing = await Invitation.findOne({
    email: email.toLowerCase(),
    organizationId,
    status: 'pending',
    expiresAt: { $gt: new Date() },
  });

  if (existing) {
    throw new ConflictError('Active invitation already exists for this email');
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invitation = await Invitation.create({
    email: email.toLowerCase(),
    role,
    organizationId,
    invitedBy: inviter._id,
    token,
    expiresAt,
  });

  // TODO: Send email when email service is set up
  const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/sign-up?token=${token}`;
  console.log('Invitation link:', inviteLink); // For development


  const emailHtml = await render(
    InvitationEmail({
      invitedEmail: email,
      invitedByName: inviter.name,
      invitedByEmail: inviter.email,
      organizationName: organization.name,
      inviteLink,
    })
  );
  await sendEmail([email], `Join ${organization.name} on AgencyOS`, emailHtml);

  res.status(StatusCodes.CREATED).json({
    success: true,
    data: {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
      inviteLink, // Remove in production
    },
  });
});

export const handleVerifyInvitation = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.validatedParams as VerifyTokenSchemaType;

  const invitation = await Invitation.findOne({
    token,
    status: 'pending',
    expiresAt: { $gt: new Date() },
  }).populate<{ organizationId: IOrganization }>('organizationId', 'name subscriptionStatus');

  if (!invitation) {
    throw new NotFoundError('Invalid or expired invitation');
  }

  if (invitation.organizationId.subscriptionStatus === 'canceled') {
    throw new ForbiddenError('Organization is no longer active');
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      email: invitation.email,
      organizationName: invitation.organizationId.name,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
    },
  });
});

export const handleCancelInvitation = asyncHandler(async (req: Request, res: Response) => {
  const { invitationId } = req.validatedParams as InvitationIdParamSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  const invitation = await Invitation.findById(invitationId);

  if (!invitation) {
    throw new NotFoundError('Invitation not found');
  }

  if (
    !req.user.isPlatformAdmin &&
    !req.user.organizationId.equals(invitation.organizationId)
  ) {
    throw new ForbiddenError('You do not have permission to cancel this invitation');
  }

  if (invitation.status !== 'pending') {
    throw new ConflictError('Invitation is no longer pending');
  }

  invitation.status = 'expired';
  await invitation.save();

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Invitation cancelled successfully',
  });
});

export const handleResendInvitation = asyncHandler(async (req: Request, res: Response) => {
  const { invitationId } = req.validatedParams as InvitationIdParamSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  const invitation = await Invitation.findById(invitationId).populate<{
    organizationId: IOrganization;
  }>('organizationId', 'name');

  if (!invitation) {
    throw new NotFoundError('Invitation not found');
  }

  if (
    !req.user.isPlatformAdmin &&
    !req.user.organizationId.equals(invitation.organizationId._id)
  ) {
    throw new ForbiddenError('You do not have permission to resend this invitation');
  }

  if (invitation.status !== 'pending') {
    throw new ConflictError('Invitation is no longer pending');
  }

  const inviter = await User.findOne({ cognitoId: req.user.sub });
  if (!inviter) {
    throw new UnauthorizedError('User not found');
  }

  // Generate new token and extend expiry
  const newToken = crypto.randomBytes(32).toString('hex');
  invitation.token = newToken;
  invitation.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await invitation.save();

  const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/sign-up?token=${newToken}`;

  const emailHtml = await render(
    InvitationEmail({
      invitedEmail: invitation.email,
      invitedByName: inviter.name,
      invitedByEmail: inviter.email,
      organizationName: invitation.organizationId.name,
      inviteLink,
    })
  );
  await sendEmail([invitation.email], `Reminder: Join ${invitation.organizationId.name} on AgencyOS`, emailHtml);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Invitation resent successfully',
    data: {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt,
    },
  });
});

export const handleGetOrganizationInvitations = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  const { organizationId } = req.user;

  const invitations = await Invitation.find({
    organizationId,
    status: 'pending',
    expiresAt: { $gt: new Date() },
  })
    .populate('invitedBy', 'name email')
    .sort({ createdAt: -1 });

  res.status(StatusCodes.OK).json({
    success: true,
    data: invitations,
  });
});