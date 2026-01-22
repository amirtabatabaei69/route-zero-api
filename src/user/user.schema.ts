import * as z from 'zod';
import { UserRole } from './user.model';



const ROLE_VALUES = Object.values(UserRole) as [string, ...string[]];

export const passwordSchema = z
  .string()
  .min(7, 'Password must be at least 7 characters long.')
  .regex(/[a-z]/, 'Password needs a lowercase letter.')
  .regex(/[A-Z]/, 'Password needs an uppercase letter.')
  .regex(/[0-9]/, 'Password needs a number.')
  .regex(/[^a-zA-Z0-9]/, 'Password needs a symbol.');

export const getUsersSchema = z.object({
  searchString: z.string().trim().transform(s => (s === '' ? undefined : s)).optional(),
  limitParam: z.coerce.number().int().min(0).default(10),
  pageParam: z.coerce.number().int().min(1).default(1),
  filterByRole: z.enum(ROLE_VALUES).optional(), 
});



export type GetUsersSchemaType = z.infer<typeof getUsersSchema>;
