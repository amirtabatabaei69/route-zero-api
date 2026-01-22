import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../../utils/asyncHandler";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../../utils/errors";
import { CargoType } from "./cargo-types.model";
import {
  CreateCargoTypeSchemaType,
  UpdateCargoTypeSchemaType,
  CargoTypeIdParamSchemaType,
} from "./cargo-types.schema";

export const createCargoType = asyncHandler(
  async (req: Request, res: Response) => {
    const data = req.validatedBody as CreateCargoTypeSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage cargo types");
    }

    const existing = await CargoType.findOne({ name: data.name });
    if (existing) {
      throw new ConflictError("Cargo type with this name already exists");
    }

    const cargoType = await CargoType.create(data);

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: cargoType,
    });
  },
);

export const getCargoTypes = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view cargo types");
    }

    const cargoTypes = await CargoType.find().sort({ name: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      data: cargoTypes,
    });
  },
);

export const getCargoTypeById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as CargoTypeIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view cargo types");
    }

    const cargoType = await CargoType.findById(id);
    if (!cargoType) {
      throw new NotFoundError("Cargo type not found");
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: cargoType,
    });
  },
);

export const updateCargoType = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as CargoTypeIdParamSchemaType;
    const updateData = req.validatedBody as UpdateCargoTypeSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage cargo types");
    }

    const cargoType = await CargoType.findById(id);
    if (!cargoType) {
      throw new NotFoundError("Cargo type not found");
    }

    if (updateData.name && updateData.name !== cargoType.name) {
      const nameExists = await CargoType.findOne({
        name: updateData.name,
        _id: { $ne: id },
      });
      if (nameExists) {
        throw new ConflictError("Cargo type with this name already exists");
      }
    }

    const updated = await CargoType.findByIdAndUpdate(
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

export const deleteCargoType = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as CargoTypeIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage cargo types");
    }

    const cargoType = await CargoType.findById(id);
    if (!cargoType) {
      throw new NotFoundError("Cargo type not found");
    }

    await CargoType.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Cargo type deleted successfully",
    });
  },
);
