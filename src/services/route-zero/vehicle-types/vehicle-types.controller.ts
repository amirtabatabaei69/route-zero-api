import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../../utils/asyncHandler";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../../utils/errors";
import { VehicleType } from "./vehicle-types.model";
import {
  CreateVehicleTypeSchemaType,
  UpdateVehicleTypeSchemaType,
  VehicleTypeIdParamSchemaType,
} from "./vehicle-types.schema";

export const createVehicleType = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, description } =
      req.validatedBody as CreateVehicleTypeSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage vehicle types");
    }

    const existing = await VehicleType.findOne({ name });
    if (existing) {
      throw new ConflictError("Vehicle type with this name already exists");
    }

    const vehicleType = await VehicleType.create({ name, description });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: vehicleType,
    });
  },
);

export const getVehicleTypes = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view vehicle types");
    }

    const vehicleTypes = await VehicleType.find().sort({ name: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      data: vehicleTypes,
    });
  },
);

export const getVehicleTypeById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as VehicleTypeIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view vehicle types");
    }

    const vehicleType = await VehicleType.findById(id);
    if (!vehicleType) {
      throw new NotFoundError("Vehicle type not found");
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: vehicleType,
    });
  },
);

export const updateVehicleType = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as VehicleTypeIdParamSchemaType;
    const updateData = req.validatedBody as UpdateVehicleTypeSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage vehicle types");
    }

    const vehicleType = await VehicleType.findById(id);
    if (!vehicleType) {
      throw new NotFoundError("Vehicle type not found");
    }

    if (updateData.name && updateData.name !== vehicleType.name) {
      const nameExists = await VehicleType.findOne({
        name: updateData.name,
        _id: { $ne: id },
      });
      if (nameExists) {
        throw new ConflictError("Vehicle type with this name already exists");
      }
    }

    const updated = await VehicleType.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    res.status(StatusCodes.OK).json({
      success: true,
      data: updated,
    });
  },
);

export const deleteVehicleType = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as VehicleTypeIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage vehicle types");
    }

    const vehicleType = await VehicleType.findById(id);
    if (!vehicleType) {
      throw new NotFoundError("Vehicle type not found");
    }

    await VehicleType.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Vehicle type deleted successfully",
    });
  },
);
