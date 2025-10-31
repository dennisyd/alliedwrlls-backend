import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { authenticate } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate-request.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  tokenSchema
} from './auth.validators.js';
import {
  changePasswordHandler,
  forgotPasswordHandler,
  loginHandler,
  logoutHandler,
  meHandler,
  refreshHandler,
  registerHandler,
  resetPasswordHandler,
  verifyEmailHandler
} from './auth.controller.js';

export const authRouter = Router();

authRouter.post(
  '/register',
  validateRequest({ body: registerSchema }),
  asyncHandler(registerHandler)
);

authRouter.post(
  '/login',
  validateRequest({ body: loginSchema }),
  asyncHandler(loginHandler)
);

authRouter.post('/logout', asyncHandler(logoutHandler));

authRouter.post('/refresh', asyncHandler(refreshHandler));

authRouter.post(
  '/forgot-password',
  validateRequest({ body: forgotPasswordSchema }),
  asyncHandler(forgotPasswordHandler)
);

authRouter.post(
  '/reset-password',
  validateRequest({ body: resetPasswordSchema }),
  asyncHandler(resetPasswordHandler)
);

authRouter.post(
  '/change-password',
  authenticate(),
  validateRequest({ body: changePasswordSchema }),
  asyncHandler(changePasswordHandler)
);

authRouter.post(
  '/verify-email',
  validateRequest({ body: tokenSchema }),
  asyncHandler(verifyEmailHandler)
);

authRouter.get('/me', authenticate(), asyncHandler(meHandler));
