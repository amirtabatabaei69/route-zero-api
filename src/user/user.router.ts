import { Router } from 'express';

import { getUsersSchema } from './user.schema';
import { handleGetUsers } from './user.controller';

import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';

export const USER_ROUTER_ROOT = '/users';

const userRouter = Router();


userRouter.get(
  '/get-users',
  protect,
  validate(getUsersSchema, 'query'),
  handleGetUsers,
);

export default userRouter;