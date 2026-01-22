import { Router } from 'express';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createModule,
  deleteModule,
  getModuleById,
  getModuleByOrg,
  getModules,
  updateModule,
} from './modules.controller';
import {
  createModuleSchema,
  moduleIdParamSchema,
  updateModuleSchema,
} from './modules.schema';

const modulesRouter = Router();

export const MODULES_ROUTER_ROOT = '/modules';

modulesRouter.post(
  '/',
  protect,
  validate(createModuleSchema, 'body'),
  createModule
);

modulesRouter.get(
  '/',
  protect,
  getModules
);

modulesRouter.get(
  '/org/:organizationId',
  protect,
  validate(moduleIdParamSchema, 'params'),
  getModuleByOrg
);

modulesRouter.get(
  '/:id',
  protect,
  validate(moduleIdParamSchema, 'params'),
  getModuleById
);

modulesRouter.patch(
  '/:id',
  protect,
  validate(moduleIdParamSchema, 'params'),
  validate(updateModuleSchema, 'body'),
  updateModule
);

modulesRouter.delete(
  '/:id',
  protect,
  validate(moduleIdParamSchema, 'params'),
  deleteModule
);

export default modulesRouter;