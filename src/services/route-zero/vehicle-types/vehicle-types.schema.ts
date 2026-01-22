import mongoose from "mongoose";
import * as z from "zod";

export const createVehicleTypeSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(50, "Name must be at most 50 characters"),
  description: z
    .string()
    .max(500, "Description must be at most 500 characters")
    .optional(),
});

export const updateVehicleTypeSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional().nullable(),
});

export const vehicleTypeIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: "Invalid vehicle type ID format",
    }),
});

export type CreateVehicleTypeSchemaType = z.infer<
  typeof createVehicleTypeSchema
>;
export type UpdateVehicleTypeSchemaType = z.infer<
  typeof updateVehicleTypeSchema
>;
export type VehicleTypeIdParamSchemaType = z.infer<
  typeof vehicleTypeIdParamSchema
>;
