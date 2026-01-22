import { Router } from "express";
import { protect } from "../../../middleware/auth";
import { validate } from "../../../middleware/validate";
import {
  createVehicleType,
  deleteVehicleType,
  getVehicleTypeById,
  getVehicleTypes,
  updateVehicleType,
} from "./vehicle-types.controller";
import {
  createVehicleTypeSchema,
  updateVehicleTypeSchema,
  vehicleTypeIdParamSchema,
} from "./vehicle-types.schema";

const vehicleTypesRouter = Router();

vehicleTypesRouter.post(
  "/",
  protect,
  validate(createVehicleTypeSchema, "body"),
  createVehicleType,
);

vehicleTypesRouter.get("/", protect, getVehicleTypes);

vehicleTypesRouter.get(
  "/:id",
  protect,
  validate(vehicleTypeIdParamSchema, "params"),
  getVehicleTypeById,
);

vehicleTypesRouter.patch(
  "/:id",
  protect,
  validate(vehicleTypeIdParamSchema, "params"),
  validate(updateVehicleTypeSchema, "body"),
  updateVehicleType,
);

vehicleTypesRouter.delete(
  "/:id",
  protect,
  validate(vehicleTypeIdParamSchema, "params"),
  deleteVehicleType,
);

export default vehicleTypesRouter;
