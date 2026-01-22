import mongoose from 'mongoose';
import z from 'zod';

export const createModuleSchema = z.object({
  name: z.string().min(1, 'Module name is required').max(50, 'Module name must be at most 50 characters long'),
  path: z.string().min(1, 'Path is required').max(50, 'Path must be at most 50 characters long'),
  icon: z.string().optional(),
});

export const updateModuleSchema = z.object({
  name: z.string().min(1, 'Module name is required').max(50, 'Module name must be at most 50 characters long').optional(),
  path: z.string().min(1, 'Path is required').max(50, 'Path must be at most 50 characters long').optional(),
  icon: z.string().optional(),
});

export const moduleIdParamSchema = z.object({
  id: z.string().trim().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid module ID format',
  }),
});

export type CreateModuleSchemaType = z.infer<typeof createModuleSchema>;
export type UpdateModuleSchemaType = z.infer<typeof updateModuleSchema>;
export type ModuleIdParamSchemaType = z.infer<typeof moduleIdParamSchema>;