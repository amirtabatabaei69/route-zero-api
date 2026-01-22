import { Router } from "express";
import { protect } from "../../../middleware/auth";
import { validate } from "../../../middleware/validate";
import {
  createCargoType,
  deleteCargoType,
  getCargoTypeById,
  getCargoTypes,
  updateCargoType,
} from "./cargo-types.controller";
import {
  createCargoTypeSchema,
  updateCargoTypeSchema,
  cargoTypeIdParamSchema,
} from "./cargo-types.schema";

const cargoTypesRouter = Router();

cargoTypesRouter.post(
  "/",
  protect,
  validate(createCargoTypeSchema, "body"),
  createCargoType,
);

cargoTypesRouter.get("/", protect, getCargoTypes);

cargoTypesRouter.get(
  "/:id",
  protect,
  validate(cargoTypeIdParamSchema, "params"),
  getCargoTypeById,
);

cargoTypesRouter.patch(
  "/:id",
  protect,
  validate(cargoTypeIdParamSchema, "params"),
  validate(updateCargoTypeSchema, "body"),
  updateCargoType,
);

cargoTypesRouter.delete(
  "/:id",
  protect,
  validate(cargoTypeIdParamSchema, "params"),
  deleteCargoType,
);

export default cargoTypesRouter;
