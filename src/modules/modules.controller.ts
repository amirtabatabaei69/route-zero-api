import { asyncHandler } from '../utils/asyncHandler';
import { Response, Request } from 'express';
import { CreateModuleSchemaType, ModuleIdParamSchemaType, UpdateModuleSchemaType } from './modules.schema';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';
import { Module } from './modules.model';
import { StatusCodes } from 'http-status-codes';

export const createModule = asyncHandler(async (req: Request, res: Response) => {
  const { icon, name, path } = req.validatedBody as CreateModuleSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const existingModule = await Module.findOne({ path });

  if (existingModule) {
    throw new ConflictError('Module with this path already exists');
  }

  const newModule = await Module.create({
    name,
    path,
    icon,
  });

  res.status(StatusCodes.CREATED).json({
    data: newModule,
  });
});


const findAllModules = () => Module.find({});
const findModulesByOrg = (organizationId: string) => Module.find({ organizationIds: organizationId });

export const getModules = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const modules = await findAllModules();

  res.status(StatusCodes.OK).json({
    data: modules,
  });
});

export const getModuleByOrg = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const { organizationId } = req.validatedParams as { organizationId: string };

  const modules = req.user.isPlatformAdmin 
    ? await findAllModules() 
    : await findModulesByOrg(organizationId);

  res.status(StatusCodes.OK).json({
    data: modules,
  });
});

export const getModuleById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedParams as ModuleIdParamSchemaType;

  

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const module = await Module.findById(id);

  if (!module) {
    throw new NotFoundError('Module not found');
  }

  res.status(StatusCodes.OK).json({
    data: module,
  });
});

export const updateModule = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedParams as ModuleIdParamSchemaType;
  const updateData = req.validatedBody as UpdateModuleSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const existingModule = await Module.findById(id);

  if (!existingModule) {
    throw new NotFoundError('Module not found');
  }

  if (updateData.path && updateData.path !== existingModule.path) {
    const pathExists = await Module.findOne({ path: updateData.path, _id: { $ne: id } });
    if (pathExists) {
      throw new ConflictError('Module with this path already exists');
    }
  }

  const updatedModule = await Module.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  );

  res.status(StatusCodes.OK).json({
    data: updatedModule,
  });
});

export const deleteModule = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedParams as ModuleIdParamSchemaType;

  if (!req.user?.isPlatformAdmin) {
    throw new ForbiddenError('You do not have access to this action');
  }

  const module = await Module.findById(id);

  if (!module) {
    throw new NotFoundError('Module not found');
  }

  await Module.findByIdAndDelete(id);

  res.status(StatusCodes.OK).json({
    message: 'Module deleted successfully',
  });
});