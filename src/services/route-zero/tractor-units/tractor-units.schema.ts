import mongoose from "mongoose";
import * as z from "zod";

export const createTractorUnitSchema = z.object({
  vehicleType: z
    .string()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: "Invalid vehicle type ID",
    }),
  manufacturer: z.string().min(1, "Manufacturer is required").max(100),
  model: z.string().min(1, "Model is required").max(100),
  year: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 2),
  batteryCapacity: z.number().positive("Battery capacity must be positive"),
  usableBattery: z.number().positive("Usable battery must be positive"),
});

export const updateTractorUnitSchema = z.object({
  vehicleType: z
    .string()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: "Invalid vehicle type ID",
    })
    .optional(),
  manufacturer: z.string().min(1).max(100).optional(),
  model: z.string().min(1).max(100).optional(),
  year: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 2)
    .optional(),
  batteryCapacity: z.number().positive().optional(),
  usableBattery: z.number().positive().optional(),
});

export const tractorUnitIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: "Invalid tractor unit ID format",
    }),
});

export type CreateTractorUnitSchemaType = z.infer<
  typeof createTractorUnitSchema
>;
export type UpdateTractorUnitSchemaType = z.infer<
  typeof updateTractorUnitSchema
>;
export type TractorUnitIdParamSchemaType = z.infer<
  typeof tractorUnitIdParamSchema
>;
