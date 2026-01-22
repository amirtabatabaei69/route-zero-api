import { StatusCodes } from 'http-status-codes';
import { asyncHandler } from '../utils/asyncHandler';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../utils/errors';
import { Organization } from './organization.model';
import { Response, Request } from 'express';
import {
  AssignModulesSchemaType,
  CreateOrgSchemaType,
  OrgIdParamSchemaType,
  RemoveModulesSchemaType,
  UpdateOrgSchemaType,
} from './organization.schema';
import { Module } from '../modules/modules.model';
import { Invitation } from '../invitation/invitation.model';
import { User, UserRole } from '../user/user.model';
import crypto from 'crypto';


import { sendEmail } from '../services/email/email.service';
import { render } from '@react-email/render';
import InvitationEmail from '../services/email/templates/invitation.template';

/**
 * Create organization with owner invitation (Platform Admin only)
 */
export const createOrganization = asyncHandler(async (req: Request, res: Response) => {
  const { name, slug, domain, address, phone, postcode, plan, ownerEmail, ownerName, limits } =
    req.validatedBody as CreateOrgSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  // Check if slug already exists
  const existingOrg = await Organization.findOne({ slug });
  if (existingOrg) {
    throw new ConflictError('Organization with this slug already exists');
  }

  // Check if owner email already has a pending invitation
  const existingInvitation = await Invitation.findOne({
    email: ownerEmail.toLowerCase(),
    status: 'pending',
    expiresAt: { $gt: new Date() },
  });

  if (existingInvitation) {
    throw new ConflictError('An active invitation already exists for this email');
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email: ownerEmail.toLowerCase() });
  if (existingUser) {
    throw new ConflictError('A user with this email already exists');
  }

  const org = await Organization.create({
    name,
    slug,
    domain,
    address,
    phone,
    postcode,
    plan: plan || 'starter',
    subscriptionStatus: 'trialing',
    trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    limits: limits || { maxUsers: 5 },
  });

  // Create invitation for the owner
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  // Get platform admin user for invitedBy field
  const platformAdmin = await User.findOne({ cognitoId: req.user.sub });

  const invitation = await Invitation.create({
    email: ownerEmail.toLowerCase(),
    role: UserRole.OWNER,
    organizationId: org._id,
    invitedBy: platformAdmin?._id || req.user.sub,
    token,
    expiresAt,
  });

  const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/sign-up?token=${token}`;

 


  const emailHtml = await render(
    InvitationEmail({
      invitedEmail: ownerEmail,
      invitedByName: 'Platform Admin',
      invitedByEmail: req.user.email || 'admin@platform.com',
      organizationName: name,
      inviteLink,
    })
  );
  await sendEmail([ownerEmail], `You've been invited to set up ${name}`, emailHtml);

  res.status(StatusCodes.CREATED).json({
    success: true,
    data: {
      organization: org,
      invitation: {
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        inviteLink, // Remove in production
      },
    },
    message: 'Organization created and invitation sent to owner',
  });
});

/**
 * Get all organizations (Platform Admin only)
 */
export const getOrganizations = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const organizations = await Organization.find({
    isPlatform: false,
    deletedAt: null,
  })
    .populate('ownerId', 'name email')
    .populate('modules', 'name path icon')
    .sort({ createdAt: -1 });

  res.status(StatusCodes.OK).json({
    success: true,
    data: organizations,
  });
});

/**
 * Get organization by ID
 */
export const getOrganizationById = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  if (!req.user.isPlatformAdmin && !req.user.organizationId?.equals(organizationId)) {
    throw new ForbiddenError('You do not have access to this organization');
  }

  const org = await Organization.findById(organizationId)
    .populate('ownerId', 'name email')
    .populate('modules', 'name path icon');

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  const orgData = org.toJSON();

  if (!org.ownerId) {
    const pendingInvitation = await Invitation.findOne({
      organizationId,
      role: UserRole.OWNER,
      status: 'pending',
    });

    if (pendingInvitation) {
      (orgData as typeof orgData & { pendingOwnerInvitation: object }).pendingOwnerInvitation = {
        email: pendingInvitation.email,
        expiresAt: pendingInvitation.expiresAt,
        status: pendingInvitation.status,
      };
    }
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: orgData,
  });
});

/**
 * Update organization (Platform Admin only)
 */
export const updateOrganization = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;
  const updateData = req.validatedBody as UpdateOrgSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  if (org.isPlatform) {
    throw new ForbiddenError('Cannot modify platform organization');
  }

  // Check slug uniqueness if being updated
  if (updateData.slug && updateData.slug !== org.slug) {
    const slugExists = await Organization.findOne({
      slug: updateData.slug,
      _id: { $ne: organizationId },
    });
    if (slugExists) {
      throw new ConflictError('Organization with this slug already exists');
    }
  }

  const updatedOrg = await Organization.findByIdAndUpdate(
    organizationId,
    { $set: updateData },
    { new: true, runValidators: true }
  )
    .populate('ownerId', 'name email')
    .populate('modules', 'name path icon');

  res.status(StatusCodes.OK).json({
    success: true,
    data: updatedOrg,
  });
});

/**
 * Delete organization - soft delete (Platform Admin only)
 */
export const deleteOrganization = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  if (org.isPlatform) {
    throw new ForbiddenError('Cannot delete platform organization');
  }

  // Soft delete
  await Organization.findByIdAndUpdate(organizationId, {
    $set: {
      deletedAt: new Date(),
      subscriptionStatus: 'canceled',
    },
  });

  // Expire all pending invitations
  await Invitation.updateMany(
    { organizationId, status: 'pending' },
    { $set: { status: 'expired' } }
  );

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Organization deleted successfully',
  });
});

/**
 * Get organization modules
 */
export const getOrganizationModules = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  // Platform admins can view any org, others can only view their own
  if (!req.user.isPlatformAdmin && !req.user.organizationId?.equals(organizationId)) {
    throw new ForbiddenError('You do not have access to this organization');
  }

  const org = await Organization.findById(organizationId)
    .populate({
      path: 'modules',
      select: 'name path icon',
    })
    .lean();

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: org.modules || [],
  });
});

/**
 * Get available modules (not assigned) for organization (Platform Admin only)
 */
export const getAvailableModulesForOrg = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  // Get all modules that are NOT assigned to this org
  const availableModules = await Module.find({
    _id: { $nin: org.modules || [] },
  });

  res.status(StatusCodes.OK).json({
    success: true,
    data: availableModules,
  });
});

/**
 * Assign modules to organization (Platform Admin only)
 */
export const assignModulesToOrg = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;
  const { moduleIds } = req.validatedBody as AssignModulesSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  // Verify all modules exist
  const modules = await Module.find({ _id: { $in: moduleIds } });

  if (modules.length !== moduleIds.length) {
    throw new NotFoundError('One or more modules not found');
  }

  // Add modules that aren't already assigned (using $addToSet to avoid duplicates)
  const updatedOrg = await Organization.findByIdAndUpdate(
    organizationId,
    { $addToSet: { modules: { $each: moduleIds } } },
    { new: true, runValidators: true }
  ).populate('modules', 'name path icon');

  res.status(StatusCodes.OK).json({
    success: true,
    data: updatedOrg,
    message: 'Modules assigned successfully',
  });
});

/**
 * Remove modules from organization (Platform Admin only)
 */
export const removeModulesFromOrg = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;
  const { moduleIds } = req.validatedBody as RemoveModulesSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  const updatedOrg = await Organization.findByIdAndUpdate(
    organizationId,
    { $pull: { modules: { $in: moduleIds } } },
    { new: true, runValidators: true }
  ).populate('modules', 'name path icon');

  res.status(StatusCodes.OK).json({
    success: true,
    data: updatedOrg,
    message: 'Modules removed successfully',
  });
});

/**
 * Get organization users
 */
export const getOrganizationUsers = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  // Platform admins can view any org, others can only view their own
  if (!req.user.isPlatformAdmin && !req.user.organizationId?.equals(organizationId)) {
    throw new ForbiddenError('You do not have access to this organization');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  const users = await User.find({ organizationId })
    .select('id name email role status createdAt lastLoginAt')
    .sort({ createdAt: -1 });

  res.status(StatusCodes.OK).json({
    success: true,
    data: users,
  });
});

/**
 * Get organization pending invitations
 */
export const getOrganizationInvitations = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  // Platform admins can view any org, others can only view their own
  if (!req.user.isPlatformAdmin && !req.user.organizationId?.equals(organizationId)) {
    throw new ForbiddenError('You do not have access to this organization');
  }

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

/**
 * Get organization stats (Platform Admin only)
 */
export const getOrganizationStats = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  const [userCount, pendingInvitations, moduleCount] = await Promise.all([
    User.countDocuments({ organizationId }),
    Invitation.countDocuments({
      organizationId,
      status: 'pending',
      expiresAt: { $gt: new Date() },
    }),
    org.modules?.length || 0,
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      users: {
        current: userCount,
        max: org.limits.maxUsers,
      },
      pendingInvitations,
      modules: moduleCount,
      subscription: {
        status: org.subscriptionStatus,
        plan: org.plan,
        trialEndsAt: org.trialEndsAt,
        subscriptionEndsAt: org.subscriptionEndsAt,
      },
    },
  });
});

export const resendOwnerInvitation = asyncHandler(async (req: Request, res: Response) => {
  const { organizationId } = req.validatedParams as OrgIdParamSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const org = await Organization.findById(organizationId);

  if (!org || org.deletedAt) {
    throw new NotFoundError('Organization not found');
  }

  if (org.ownerId) {
    throw new ConflictError('Organization already has an active owner');
  }

  const invitation = await Invitation.findOne({
    organizationId,
    role: UserRole.OWNER,
    status: 'pending',
  });

  if (!invitation) {
    throw new NotFoundError('No pending owner invitation found for this organization');
  }

  const platformAdmin = await User.findOne({ cognitoId: req.user.sub });

  const newToken = crypto.randomBytes(32).toString('hex');
  invitation.token = newToken;
  invitation.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await invitation.save();

  const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/sign-up?token=${newToken}`;

  const emailHtml = await render(
    InvitationEmail({
      invitedEmail: invitation.email,
      invitedByName: platformAdmin?.name || 'Platform Admin',
      invitedByEmail: req.user.email || 'admin@platform.com',
      organizationName: org.name,
      inviteLink,
    })
  );
  await sendEmail([invitation.email], `Reminder: You've been invited to set up ${org.name}`, emailHtml);

  res.status(StatusCodes.OK).json({
    success: true,
    message: 'Owner invitation resent successfully',
    data: {
      email: invitation.email,
      expiresAt: invitation.expiresAt,
    },
  });
});