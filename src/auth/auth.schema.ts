import * as z from 'zod';

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1, 'Name is required'),
  token: z.string().min(1, 'Invitation token is required'),
});

export const setPasswordSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  session: z.string().min(1),
});

export type LoginSchemaType = z.infer<typeof loginSchema>;
export type RegisterSchemaType = z.infer<typeof registerSchema>;
export type SetPasswordSchemaType = z.infer<typeof setPasswordSchema>;