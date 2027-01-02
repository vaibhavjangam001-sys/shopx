import { Router } from 'express';
import {
  loginUserController,
  logoutUserController,
  refreshTokenController,
  registerUserController,
} from '../../controllers/auth/index.js';
import {
  loginUserAuthValidator,
  registerUserAuthValidator,
} from '../../validators/auth/index.js';
import {
  loginRateLimiterMiddleware,
  registerRateLimiterMiddleware,
  validationMiddleware,
} from '../../middlewares/index.js';

const authRouter = Router();

// Register User :-
authRouter.post(
  '/register',
  registerRateLimiterMiddleware,
  registerUserAuthValidator,
  validationMiddleware,
  registerUserController
);

// Login User :-
authRouter.post(
  '/login',
  loginRateLimiterMiddleware,
  loginUserAuthValidator,
  validationMiddleware,
  loginUserController
);

// Logout user :-
authRouter.post('/logout', logoutUserController);

// Refresh token
authRouter.post('/refresh', refreshTokenController);

export default authRouter;
