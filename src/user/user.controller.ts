import { asyncHandler } from '../utils/asyncHandler';
import { Response, Request } from 'express';
import {  GetUsersSchemaType } from './user.schema';
import { User } from './user.model';
import { StatusCodes } from 'http-status-codes';
import { UnauthorizedError } from '../utils/errors';

export const handleGetUsers = asyncHandler(async (req: Request, res: Response) => {
  const { limitParam, pageParam, searchString, filterByRole } =
    (req as Request & { validatedQuery: GetUsersSchemaType }).validatedQuery;

  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  const filter: any = {
    organizationId: req.user.organizationId,
  };

  if (searchString) {
    const regex = new RegExp(searchString, 'i');
    filter.$or = [{ email: regex }, { name: regex }];
  }
  if (filterByRole) filter.role = filterByRole;

  const skip = (pageParam - 1) * limitParam;
  const users = await User.find(filter)
    .skip(skip)
    .limit(limitParam)
    .select('id name email role createdAt');

  res.status(StatusCodes.OK).json({
    data: users,
    page: pageParam,
    limit: limitParam,
  });
});




