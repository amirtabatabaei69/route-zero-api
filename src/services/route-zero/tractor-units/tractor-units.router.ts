// src/services/route-zero/tractor-units/tractor-units.router.ts
import { Router } from "express";
import { protect } from "../../../middleware/auth";
import { validate } from "../../../middleware/validate";
import {
  createTractorUnit,
  deleteTractorUnit,
  getTractorUnitById,
  getTractorUnits,
  updateTractorUnit,
} from "./tractor-units.controller";
import {
  createTractorUnitSchema,
  updateTractorUnitSchema,
  tractorUnitIdParamSchema,
} from "./tractor-units.schema";

const tractorUnitsRouter = Router();

tractorUnitsRouter.post(
  "/",
  protect,
  validate(createTractorUnitSchema, "body"),
  createTractorUnit
);

tractorUnitsRouter.get("/", protect, getTractorUnits);

tractorUnitsRouter.get(
  "/:id",
  protect,
  validate(tractorUnitIdParamSchema, "params"),
  getTractorUnitById
);

tractorUnitsRouter.patch(
  "/:id",
  protect,
  validate(tractorUnitIdParamSchema, "params"),
  validate(updateTractorUnitSchema, "body"),
  updateTractorUnit
);

tractorUnitsRouter.delete(
  "/:id",
  protect,
  validate(tractorUnitIdParamSchema, "params"),
  deleteTractorUnit
);

export default tractorUnitsRouter;
