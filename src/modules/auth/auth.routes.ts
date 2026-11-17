import { Router } from 'express';
import { asyncHandler } from '../../core/utils/async-handler';
import { authenticate } from '../../middleware/auth.middleware';
import { authRateLimiter } from '../../middleware/rate-limit.middleware';
import { validateRequest } from '../../validation/validate.middleware';
import { authController } from './auth.controller';
import {
  acceptInviteSchema,
  forgotPasswordSchema,
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.validation';

const router = Router();

router.post(
  '/register',
  authRateLimiter,
  validateRequest(registerSchema),
  asyncHandler(authController.register)
);

router.post(
  '/login',
  authRateLimiter,
  validateRequest(loginSchema),
  asyncHandler(authController.login)
);

router.post(
  '/refresh-token',
  authRateLimiter,
  validateRequest(refreshTokenSchema),
  asyncHandler(authController.refreshToken)
);

router.post(
  '/logout',
  authenticate,
  validateRequest(logoutSchema),
  asyncHandler(authController.logout)
);

router.post(
  '/forgot-password',
  authRateLimiter,
  validateRequest(forgotPasswordSchema),
  asyncHandler(authController.forgotPassword)
);

router.post(
  '/reset-password',
  authRateLimiter,
  validateRequest(resetPasswordSchema),
  asyncHandler(authController.resetPassword)
);

router.post(
  '/accept-invite',
  authRateLimiter,
  validateRequest(acceptInviteSchema),
  asyncHandler(authController.acceptInvite)
);

router.get('/me', authenticate, asyncHandler(authController.getMe));

export const authRoutes = router;
