import crypto from 'crypto';
import createHttpError from 'http-errors';
import { FilterQuery } from 'mongoose';

import { env } from '../../config/env.js';
import { UserModel, User } from '../../models/user.model.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import {
  AuthUser,
  createSessionTokens,
  verifyRefreshToken
} from '../../utils/tokens.js';
import { passwordResetTemplate, verifyEmailTemplate } from '../../utils/email/templates.js';
import { sendMail } from '../../utils/email/transporter.js';

const randomToken = () => crypto.randomBytes(32).toString('hex');
const hashToken = (token: string) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const toAuthUser = (user: User): AuthUser => ({
  sub: user._id.toString(),
  email: user.email,
  role: user.role
});

export const registerUser = async ({
  fullName,
  email,
  password,
  role
}: {
  fullName: string;
  email: string;
  password: string;
  role?: 'ADMIN' | 'STANDARD';
}) => {
  const normalizedEmail = email.toLowerCase();
  const exists = await UserModel.findOne({ email: normalizedEmail });
  if (exists) throw createHttpError(409, 'Email already registered');

  const passwordHash = await hashPassword(password);
  const verifyToken = randomToken();
  const user = await UserModel.create({
    fullName,
    email: normalizedEmail,
    passwordHash,
    role: role ?? 'STANDARD',
    status: 'active',
    emailVerified: false,
    emailVerifyToken: hashToken(verifyToken),
    emailVerifyExpiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24)
  });

  await sendMail({
    to: normalizedEmail,
    subject: 'Verify your email',
    html: verifyEmailTemplate(verifyToken)
  });

  return user;
};

export const authenticateUser = async ({
  email,
  password
}: {
  email: string;
  password: string;
}) => {
  const user = await UserModel.findOne({ email: email.toLowerCase() });
  if (!user) throw createHttpError(401, 'Invalid credentials');
  if (user.status !== 'active') throw createHttpError(403, 'Account disabled');

  const valid = await verifyPassword(user.passwordHash, password);
  if (!valid) throw createHttpError(401, 'Invalid credentials');

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = createSessionTokens(toAuthUser(user));
  return { user, tokens };
};

const findUserByToken = async (
  tokenField: 'resetToken' | 'emailVerifyToken',
  expiresField: 'resetTokenExpiresAt' | 'emailVerifyExpiresAt',
  token: string
) => {
  const hashed = hashToken(token);
  const query: FilterQuery<User> = {
    [tokenField]: hashed,
    [expiresField]: { $gt: new Date() }
  } as FilterQuery<User>;

  const user = await UserModel.findOne(query);
  if (!user) throw createHttpError(400, 'Token invalid or expired');
  return user;
};

export const initiatePasswordReset = async (email: string) => {
  const user = await UserModel.findOne({ email: email.toLowerCase() });
  if (!user) return;

  const token = randomToken();
  user.resetToken = hashToken(token);
  user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
  await user.save();

  await sendMail({
    to: user.email,
    subject: 'Password reset instructions',
    html: passwordResetTemplate(token)
  });
};

export const resetPassword = async (token: string, password: string) => {
  const user = await findUserByToken(
    'resetToken',
    'resetTokenExpiresAt',
    token
  );
  user.passwordHash = await hashPassword(password);
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();
  return user;
};

export const changePassword = async ({
  userId,
  currentPassword,
  newPassword
}: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}) => {
  const user = await UserModel.findById(userId);
  if (!user) throw createHttpError(404, 'User not found');

  const valid = await verifyPassword(user.passwordHash, currentPassword);
  if (!valid) throw createHttpError(400, 'Current password incorrect');

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  return user;
};

export const verifyEmail = async (token: string) => {
  const user = await findUserByToken(
    'emailVerifyToken',
    'emailVerifyExpiresAt',
    token
  );
  user.emailVerified = true;
  user.emailVerifyToken = undefined;
  user.emailVerifyExpiresAt = undefined;
  await user.save();
  return user;
};

export const refreshSession = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);
  const user = await UserModel.findById(payload.sub);
  if (!user) throw createHttpError(401, 'Invalid session');
  if (user.status !== 'active') throw createHttpError(403, 'Account disabled');
  const tokens = createSessionTokens(toAuthUser(user));
  return { user, tokens };
};

export const attachSessionCookies = (
  res: import('express').Response,
  tokens: { accessToken: string; refreshToken: string }
) => {
  const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/'
  };
  res.cookie('accessToken', tokens.accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000
  });
  res.cookie('refreshToken', tokens.refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};
