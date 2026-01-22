import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../../utils/asyncHandler";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../../utils/errors";
import { EnergyModel } from "./energy-models.model";
import {
  CreateEnergyModelSchemaType,
  UpdateEnergyModelSchemaType,
  EnergyModelIdParamSchemaType,
} from "./energy-models.schema";

export const createEnergyModel = asyncHandler(
  async (req: Request, res: Response) => {
    const data = req.validatedBody as CreateEnergyModelSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage energy models");
    }

    const existing = await EnergyModel.findOne({ name: data.name });
    if (existing) {
      throw new ConflictError("Energy model with this name already exists");
    }

    const energyModel = await EnergyModel.create(data);

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: energyModel,
    });
  },
);

export const getEnergyModels = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view energy models");
    }

    const energyModels = await EnergyModel.find().sort({ name: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      data: energyModels,
    });
  },
);

export const getEnergyModelById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as EnergyModelIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can view energy models");
    }

    const energyModel = await EnergyModel.findById(id);
    if (!energyModel) {
      throw new NotFoundError("Energy model not found");
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: energyModel,
    });
  },
);

export const updateEnergyModel = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as EnergyModelIdParamSchemaType;
    const updateData = req.validatedBody as UpdateEnergyModelSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage energy models");
    }

    const energyModel = await EnergyModel.findById(id);
    if (!energyModel) {
      throw new NotFoundError("Energy model not found");
    }

    if (updateData.name && updateData.name !== energyModel.name) {
      const nameExists = await EnergyModel.findOne({
        name: updateData.name,
        _id: { $ne: id },
      });
      if (nameExists) {
        throw new ConflictError("Energy model with this name already exists");
      }
    }

    const updated = await EnergyModel.findByIdAndUpdate(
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

export const deleteEnergyModel = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.validatedParams as EnergyModelIdParamSchemaType;

    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError("Only platform admins can manage energy models");
    }

    const energyModel = await EnergyModel.findById(id);
    if (!energyModel) {
      throw new NotFoundError("Energy model not found");
    }

    await EnergyModel.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Energy model deleted successfully",
    });
  },
);
