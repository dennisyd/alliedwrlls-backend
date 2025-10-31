import type { Request, Response } from 'express';
import createHttpError from 'http-errors';

import {
  attachSessionCookies,
  authenticateUser,
  changePassword,
  initiatePasswordReset,
  refreshSession,
  registerUser,
  resetPassword,
  toAuthUser,
  verifyEmail
} from './auth.service.js';
import { createSessionTokens } from '../../utils/tokens.js';
import { serializeUser } from '../users/user.presenter.js';
import { UserModel } from '../../models/user.model.js';

export const registerHandler = async (req: Request, res: Response) => {
  const user = await registerUser(req.body);
  const tokens = createSessionTokens(toAuthUser(user));
  attachSessionCookies(res, tokens);
  res.status(201).json({ user: serializeUser(user), tokens });
};

export const loginHandler = async (req: Request, res: Response) => {
  const { user, tokens } = await authenticateUser(req.body);
  attachSessionCookies(res, tokens);
  res.json({ user: serializeUser(user), tokens });
};

export const logoutHandler = async (_req: Request, res: Response) => {
  res
    .clearCookie('accessToken', { httpOnly: true, sameSite: 'strict', path: '/' })
    .clearCookie('refreshToken', { httpOnly: true, sameSite: 'strict', path: '/' })
    .status(204)
    .send();
};

export const refreshHandler = async (req: Request, res: Response) => {
  const token =
    req.cookies?.refreshToken ??
    req.body?.refreshToken ??
    req.get('authorization')?.replace('Bearer ', '');
  if (!token) throw createHttpError(401, 'Refresh token missing');
  const { user, tokens } = await refreshSession(token);
  attachSessionCookies(res, tokens);
  res.json({ user: serializeUser(user), tokens });
};

export const forgotPasswordHandler = async (req: Request, res: Response) => {
  await initiatePasswordReset(req.body.email);
  res.json({ message: 'If the email exists, instructions were sent.' });
};

export const resetPasswordHandler = async (req: Request, res: Response) => {
  await resetPassword(req.body.token, req.body.password);
  res.json({ message: 'Password updated' });
};

export const changePasswordHandler = async (req: Request, res: Response) => {
  if (!req.authUser) throw createHttpError(401, 'Authentication required');
  await changePassword({
    userId: req.authUser.sub,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword
  });
  res.json({ message: 'Password updated' });
};

export const verifyEmailHandler = async (req: Request, res: Response) => {
  await verifyEmail(req.body.token);
  res.json({ message: 'Email verified' });
};

export const meHandler = async (req: Request, res: Response) => {
  if (!req.authUser) throw createHttpError(401, 'Authentication required');
  const user = await UserModel.findById(req.authUser.sub);
  if (!user) throw createHttpError(404, 'User not found');
  res.json({ user: serializeUser(user) });
};
