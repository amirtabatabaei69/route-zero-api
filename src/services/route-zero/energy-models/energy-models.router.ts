import { Router } from "express";
import { protect } from "../../../middleware/auth";
import { validate } from "../../../middleware/validate";
import {
  createEnergyModel,
  deleteEnergyModel,
  getEnergyModelById,
  getEnergyModels,
  updateEnergyModel,
} from "./energy-models.controller";
import {
  createEnergyModelSchema,
  updateEnergyModelSchema,
  energyModelIdParamSchema,
} from "./energy-models.schema";

const energyModelsRouter = Router();

energyModelsRouter.post(
  "/",
  protect,
  validate(createEnergyModelSchema, "body"),
  createEnergyModel,
);

energyModelsRouter.get("/", protect, getEnergyModels);

energyModelsRouter.get(
  "/:id",
  protect,
  validate(energyModelIdParamSchema, "params"),
  getEnergyModelById,
);

energyModelsRouter.patch(
  "/:id",
  protect,
  validate(energyModelIdParamSchema, "params"),
  validate(updateEnergyModelSchema, "body"),
  updateEnergyModel,
);

energyModelsRouter.delete(
  "/:id",
  protect,
  validate(energyModelIdParamSchema, "params"),
  deleteEnergyModel,
);

export default energyModelsRouter;
