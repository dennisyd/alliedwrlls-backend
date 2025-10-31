import { Router } from 'express';

import { asyncHandler } from '../../middleware/async-handler.js';
import { requireRole } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate-request.js';
import {
  listUsersQuerySchema,
  updateUserSchema
} from './user.validators.js';
import { listUsers, updateUser } from './user.service.js';
import { serializeUser } from './user.presenter.js';

export const userRouter = Router();

userRouter.use(requireRole(['ADMIN']));

userRouter.get(
  '/',
  validateRequest({ query: listUsersQuerySchema }),
  asyncHandler(async (req, res) => {
    const result = await listUsers(req.query);
    res.json({
      ...result,
      data: result.data.map(serializeUser)
    });
  })
);

userRouter.patch(
  '/:id',
  validateRequest({ body: updateUserSchema }),
  asyncHandler(async (req, res) => {
    const user = await updateUser({
      userId: req.params.id,
      updates: req.body
    });
    res.json({ user: serializeUser(user) });
  })
);
