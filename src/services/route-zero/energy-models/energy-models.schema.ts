import mongoose from "mongoose";
import * as z from "zod";

export const createEnergyModelSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  baseKwhPerKm: z.number().positive("Base kWh/km must be positive"),
  weightFactor: z.number().min(0, "Weight factor cannot be negative"),
  tempFactor: z.number().min(0, "Temp factor cannot be negative"),
  description: z.string().max(500).optional(),
});

export const updateEnergyModelSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  baseKwhPerKm: z.number().positive().optional(),
  weightFactor: z.number().min(0).optional(),
  tempFactor: z.number().min(0).optional(),
  description: z.string().max(500).optional().nullable(),
});

export const energyModelIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: "Invalid energy model ID format",
    }),
});

export type CreateEnergyModelSchemaType = z.infer<
  typeof createEnergyModelSchema
>;
export type UpdateEnergyModelSchemaType = z.infer<
  typeof updateEnergyModelSchema
>;
export type EnergyModelIdParamSchemaType = z.infer<
  typeof energyModelIdParamSchema
>;
