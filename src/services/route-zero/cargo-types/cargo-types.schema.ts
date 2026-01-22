import mongoose from "mongoose";
import * as z from "zod";

export const createCargoTypeSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  defaultWeightKg: z.number().positive("Default weight must be positive"),
  description: z.string().max(500).optional(),
});

export const updateCargoTypeSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  defaultWeightKg: z.number().positive().optional(),
  description: z.string().max(500).optional().nullable(),
});

export const cargoTypeIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: "Invalid cargo type ID format",
    }),
});

export type CreateCargoTypeSchemaType = z.infer<typeof createCargoTypeSchema>;
export type UpdateCargoTypeSchemaType = z.infer<typeof updateCargoTypeSchema>;
export type CargoTypeIdParamSchemaType = z.infer<typeof cargoTypeIdParamSchema>;
