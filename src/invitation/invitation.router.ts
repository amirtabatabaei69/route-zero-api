import { Router } from 'express';
import { validate } from '../middleware/validate';
import {
  createInvitationSchema,
  invitationIdParamSchema,
  verifyTokenSchema,
} from './invitation.schema';
import {
  handleCancelInvitation,
  handleCreateInvitation,
  handleGetOrganizationInvitations,
  handleResendInvitation,
  handleVerifyInvitation,
} from './invitation.controller';
import { protect, requirePermission } from '../middleware/auth';
import { Permission } from '../user/user.model';

export const INVITATION_ROUTER_ROOT = '/invitations';

const invitationRouter = Router();

// Get all pending invitations for current user's org
invitationRouter.get(
  '/',
  protect,
  requirePermission(Permission.USERS_INVITE),
  handleGetOrganizationInvitations
);

// Create invitation
invitationRouter.post(
  '/',
  protect,
  requirePermission(Permission.USERS_INVITE),
  validate(createInvitationSchema, 'body'),
  handleCreateInvitation
);

// Verify invitation token (public)
invitationRouter.get(
  '/verify/:token',
  validate(verifyTokenSchema, 'params'),
  handleVerifyInvitation
);

// Cancel invitation
invitationRouter.post(
  '/:invitationId/cancel',
  protect,
  requirePermission(Permission.USERS_INVITE),
  validate(invitationIdParamSchema, 'params'),
  handleCancelInvitation
);

// Resend invitation
invitationRouter.post(
  '/:invitationId/resend',
  protect,
  requirePermission(Permission.USERS_INVITE),
  validate(invitationIdParamSchema, 'params'),
  handleResendInvitation
);

export default invitationRouter;