import { Router } from 'express';
import {
  handleGetCurrentUser,
  handleLogin,
  handleLogout,
  handleRefreshToken,
  handleRegister,
  handleSetFirstTimePassword,
} from './auth.controller';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema, setPasswordSchema } from './auth.schema';
import { protect } from '../middleware/auth';

export const AUTH_ROUTER_ROOT = '/auth';

const authRouter = Router();

authRouter.post('/login', validate(loginSchema, 'body'), handleLogin);
authRouter.post('/register', validate(registerSchema, 'body'), handleRegister);
authRouter.post('/set-password', validate(setPasswordSchema, 'body'), handleSetFirstTimePassword);
authRouter.post('/refresh', handleRefreshToken);
authRouter.get('/me', protect, handleGetCurrentUser);
authRouter.post('/logout', handleLogout);

export default authRouter;