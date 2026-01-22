import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../../utils/asyncHandler";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../../utils/errors";
import { TractorUnit } from "./tractor-units.model";
import { VehicleType } from "../vehicle-types/vehicle-types.model";
import {
  CreateTractorUnitSchemaType,
  UpdateTractorUnitSchemaType,
  TractorUnitIdParamSchemaType,
} from "./tractor-units.schema";

export const createTractorUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const data = req.validatedBody as CreateTractorUnitSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage tractor units");
    }

    const vehicleTypeExists = await VehicleType.findById(data.vehicleType);
    if (!vehicleTypeExists) {
      throw new NotFoundError("Vehicle type not found");
    }

    const existing = await TractorUnit.findOne({
      manufacturer: data.manufacturer,
      model: data.model,
      year: data.year,
    });
    if (existing) {
      throw new ConflictError(
        "Tractor unit with this manufacturer, model, and year already exists",
      );
    }

    const tractorUnit = await TractorUnit.create(data);
    await tractorUnit.populate("vehicleType", "name");

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: tractorUnit,
    });
  },
);

export const getTractorUnits = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view tractor units");
    }

    const tractorUnits = await TractorUnit.find()
      .populate("vehicleType", "name")
      .sort({ manufacturer: 1, model: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      data: tractorUnits,
    });
  },
);

export const getTractorUnitById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as TractorUnitIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view tractor units");
    }

    const tractorUnit = await TractorUnit.findById(id).populate(
      "vehicleType",
      "name",
    );
    if (!tractorUnit) {
      throw new NotFoundError("Tractor unit not found");
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: tractorUnit,
    });
  },
);

export const updateTractorUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as TractorUnitIdParamSchemaType;
    const updateData = req.validatedBody as UpdateTractorUnitSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage tractor units");
    }

    const tractorUnit = await TractorUnit.findById(id);
    if (!tractorUnit) {
      throw new NotFoundError("Tractor unit not found");
    }

    if (updateData.vehicleType) {
      const vehicleTypeExists = await VehicleType.findById(
        updateData.vehicleType,
      );
      if (!vehicleTypeExists) {
        throw new NotFoundError("Vehicle type not found");
      }
    }

    const updated = await TractorUnit.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true },
    ).populate("vehicleType", "name");

    res.status(StatusCodes.OK).json({
      success: true,
      data: updated,
    });
  },
);

export const deleteTractorUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as TractorUnitIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage tractor units");
    }

    const tractorUnit = await TractorUnit.findById(id);
    if (!tractorUnit) {
      throw new NotFoundError("Tractor unit not found");
    }

    await TractorUnit.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Tractor unit deleted successfully",
    });
  },
);
