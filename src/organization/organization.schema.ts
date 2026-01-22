import mongoose from 'mongoose';
import * as z from 'zod';

export const createOrgSchema = z.object({
  name: z
    .string()
    .min(1, 'Organization name is required')
    .max(50, 'Organization name must be at most 50 characters long'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(30, 'Slug must be at most 30 characters long')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  domain: z.string().optional(),
  address: z.string().max(200).optional(),
  phone: z.string().max(20).optional(),
  postcode: z.string().max(20).optional(),
  plan: z.enum(['starter', 'professional', 'enterprise']).optional(),
  ownerEmail: z.string().email('Valid email is required for owner'),
  ownerName: z.string().min(1, 'Owner name is required'),
  limits: z
    .object({
      maxUsers: z.number().min(1).optional(),
      maxProjects: z.number().min(1).optional(),
      maxStorage: z.number().min(1).optional(),
    })
    .optional(),
});

export const updateOrgSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  slug: z.string().min(1).max(30).regex(/^[a-z0-9-]+$/).optional(),
  domain: z.string().optional().nullable(),
  address: z.string().max(200).optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  postcode: z.string().max(20).optional().nullable(),
  plan: z.enum(['starter', 'professional', 'enterprise']).optional(),
  subscriptionStatus: z.enum(['active', 'canceled', 'past_due', 'trialing']).optional(),
  limits: z
    .object({
      maxUsers: z.number().min(1).optional(),
      maxProjects: z.number().min(1).optional(),
      maxStorage: z.number().min(1).optional(),
    })
    .optional(),
  settings: z
    .object({
      allowUserInvites: z.boolean().optional(),
      requireEmailVerification: z.boolean().optional(),
      allowedDomains: z.array(z.string()).optional(),
    })
    .optional(),
});

export const orgIdParamSchema = z.object({
  organizationId: z.string().trim().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid organizationId format',
  }),
});

export const assignModulesSchema = z.object({
  moduleIds: z
    .array(
      z.string().trim().refine((val) => mongoose.Types.ObjectId.isValid(val), {
        message: 'Invalid module ID format',
      })
    )
    .min(1, 'At least one module ID is required'),
});

export const removeModulesSchema = z.object({
  moduleIds: z
    .array(
      z.string().trim().refine((val) => mongoose.Types.ObjectId.isValid(val), {
        message: 'Invalid module ID format',
      })
    )
    .min(1, 'At least one module ID is required'),
});

export type CreateOrgSchemaType = z.infer<typeof createOrgSchema>;
export type UpdateOrgSchemaType = z.infer<typeof updateOrgSchema>;
export type OrgIdParamSchemaType = z.infer<typeof orgIdParamSchema>;
export type AssignModulesSchemaType = z.infer<typeof assignModulesSchema>;
export type RemoveModulesSchemaType = z.infer<typeof removeModulesSchema>;