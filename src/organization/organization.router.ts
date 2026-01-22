import { Router } from 'express';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  assignModulesToOrg,
  createOrganization,
  deleteOrganization,
  getAvailableModulesForOrg,
  getOrganizationById,
  getOrganizationInvitations,
  getOrganizationModules,
  getOrganizations,
  getOrganizationStats,
  getOrganizationUsers,
  removeModulesFromOrg,
  resendOwnerInvitation,
  updateOrganization,
} from './organization.controller';
import {
  assignModulesSchema,
  createOrgSchema,
  orgIdParamSchema,
  removeModulesSchema,
  updateOrgSchema,
} from './organization.schema';

export const ORG_ROUTER_ROOT = '/organizations';

const orgRouter = Router();

// Get all organizations (platform admin only)
orgRouter.get('/', protect, getOrganizations);

// Create organization with owner invitation (platform admin only)
orgRouter.post(
  '/',
  protect,
  validate(createOrgSchema, 'body'),
  createOrganization
);

// Get organization by ID
orgRouter.get(
  '/:organizationId',
  protect,
  validate(orgIdParamSchema, 'params'),
  getOrganizationById
);

// Update organization (platform admin only)
orgRouter.patch(
  '/:organizationId',
  protect,
  validate(orgIdParamSchema, 'params'),
  validate(updateOrgSchema, 'body'),
  updateOrganization
);

// Delete organization (platform admin only)
orgRouter.delete(
  '/:organizationId',
  protect,
  validate(orgIdParamSchema, 'params'),
  deleteOrganization
);

// Get organization stats (platform admin only)
orgRouter.get(
  '/:organizationId/stats',
  protect,
  validate(orgIdParamSchema, 'params'),
  getOrganizationStats
);

// Get users in organization
orgRouter.get(
  '/:organizationId/users',
  protect,
  validate(orgIdParamSchema, 'params'),
  getOrganizationUsers
);

// Get pending invitations for organization
orgRouter.get(
  '/:organizationId/invitations',
  protect,
  validate(orgIdParamSchema, 'params'),
  getOrganizationInvitations
);

// Get modules assigned to organization
orgRouter.get(
  '/:organizationId/modules',
  protect,
  validate(orgIdParamSchema, 'params'),
  getOrganizationModules
);

// Get available modules (not assigned) for organization (platform admin only)
orgRouter.get(
  '/:organizationId/modules/available',
  protect,
  validate(orgIdParamSchema, 'params'),
  getAvailableModulesForOrg
);

// Assign modules to organization (platform admin only)
orgRouter.post(
  '/:organizationId/modules',
  protect,
  validate(orgIdParamSchema, 'params'),
  validate(assignModulesSchema, 'body'),
  assignModulesToOrg
);

// Remove modules from organization (platform admin only)
orgRouter.delete(
  '/:organizationId/modules',
  protect,
  validate(orgIdParamSchema, 'params'),
  validate(removeModulesSchema, 'body'),
  removeModulesFromOrg
);

orgRouter.post(
  '/:organizationId/resend-invitation',
  protect,
  validate(orgIdParamSchema, 'params'),
  resendOwnerInvitation
);

export default orgRouter;