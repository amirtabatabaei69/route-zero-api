import { Request, Response, NextFunction } from 'express';
import {
  verifyCognitoAccessToken,
  extractTokenFromHeader,
} from '../utils/cognito-jwt';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { IUser, Permission, UserRole } from '../user/user.model';
import { User } from '../user/user.model';
import mongoose from 'mongoose';


export interface RequestUser {
  sub: string;
  email: string;
  role: UserRole;
  organizationId: mongoose.Types.ObjectId;
  isPlatformAdmin: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser
      validatedBody?: unknown;
      validatedQuery?: unknown;
      validatedParams?: unknown;
    }
  }
}

/**
 * Protect routes - Verify Cognito token
 */
export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {

    let token = req.cookies?.accessToken;  

    if (!token && req.headers.authorization) {
      token = extractTokenFromHeader(req.headers.authorization);
    }

    if (!token) {
      throw new UnauthorizedError('No access token provided');
    }


    const payload = await verifyCognitoAccessToken(token);  


    const user = await User.findOne({ cognitoId: payload.sub })
      .select('role organizationId email isPlatformAdmin');

    if (!user) {
      throw new UnauthorizedError('User not found');
    }


    req.user = {
      sub: payload.sub,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId || {},
      isPlatformAdmin: user.isPlatformAdmin || false,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Authorize specific roles
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError(
        `Access denied. Required role: ${allowedRoles.join(' or ')}`,
      );
    }

    next();
  };
};

/**
 * Require admin or owner role
 * 
 */
export const requireAdmin = authorize(UserRole.ADMIN, UserRole.OWNER);

/**
 * Require owner role only
 */
export const requireOwner = authorize(UserRole.OWNER);

export const requirePermission = (permission: Permission) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) throw new UnauthorizedError();

    const user: IUser | null = await User.findOne({ cognitoId: req.user.sub });
    if (!user?.hasPermission(permission)) {
      throw new ForbiddenError(`Missing permission: ${permission}`);
    }
    next();
  };
};