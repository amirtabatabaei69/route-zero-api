import { Router } from "express";
import vehicleTypesRouter from "./vehicle-types/vehicle-types.router";
import tractorUnitsRouter from "./tractor-units/tractor-units.router";
import energyModelsRouter from "./energy-models/energy-models.router";
import cargoTypesRouter from "./cargo-types/cargo-types.router";


export const ROUTE_ZERO_ROUTER_ROOT = "/route-zero";

const routeZeroRouter = Router();

routeZeroRouter.use("/vehicle-types", vehicleTypesRouter);
routeZeroRouter.use("/tractor-units", tractorUnitsRouter);
routeZeroRouter.use("/energy-models", energyModelsRouter);
routeZeroRouter.use("/cargo-types", cargoTypesRouter);


export default routeZeroRouter;
