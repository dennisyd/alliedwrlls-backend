import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

export interface AuthUser {
  sub: string;
  email: string;
  role: 'ADMIN' | 'STANDARD';
}

interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

const signToken = (
  payload: AuthUser,
  secret: string,
  expiresIn: string
): string => jwt.sign(payload, secret, { expiresIn, issuer: 'alliedwrlls' });

export const createSessionTokens = (payload: AuthUser): SessionTokens => ({
  accessToken: signToken(payload, env.JWT_ACCESS_SECRET, env.JWT_ACCESS_EXPIRES_IN),
  refreshToken: signToken(
    payload,
    env.JWT_REFRESH_SECRET,
    env.JWT_REFRESH_EXPIRES_IN
  )
});

const verifyToken = (token: string, secret: string): AuthUser =>
  jwt.verify(token, secret) as AuthUser;

export const verifyAccessToken = (token: string): AuthUser =>
  verifyToken(token, env.JWT_ACCESS_SECRET);

export const verifyRefreshToken = (token: string): AuthUser =>
  verifyToken(token, env.JWT_REFRESH_SECRET);
