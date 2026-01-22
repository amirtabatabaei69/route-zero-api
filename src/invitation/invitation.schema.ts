import mongoose from 'mongoose';
import * as z from 'zod';

export const createInvitationSchema = z.object({
  email: z.string().email(),
  role: z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']),
});

export const verifyTokenSchema = z.object({
  token: z.string().min(1),
});

export const invitationIdParamSchema = z.object({
  invitationId: z.string().trim().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid invitation ID format',
  }),
});

export type CreateInvitationSchemaType = z.infer<typeof createInvitationSchema>;
export type VerifyTokenSchemaType = z.infer<typeof verifyTokenSchema>;
export type InvitationIdParamSchemaType = z.infer<typeof invitationIdParamSchema>;