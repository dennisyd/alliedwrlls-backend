import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';

import { AuthUser, verifyAccessToken } from '../utils/tokens.js';

const getToken = (req: Request): string | null => {
  const header = req.get('authorization');
  if (header?.startsWith('Bearer ')) {
    return header.slice(7);
  }
  return req.cookies?.accessToken ?? null;
};

export const authenticate =
  (optional = false) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const token = getToken(req);
    if (!token) {
      if (optional) return next();
      return next(createHttpError(401, 'Authentication required'));
    }
    try {
      const user = verifyAccessToken(token);
      req.authUser = user;
      next();
    } catch {
      if (optional) return next();
      next(createHttpError(401, 'Invalid token'));
    }
  };

export const requireRole = (roles: AuthUser['role'][]) => {
  const set = new Set(roles);
  return (req: Request, _res: Response, next: NextFunction) => {
    const role = req.authUser?.role;
    if (!role || !set.has(role)) {
      return next(createHttpError(403, 'Insufficient permissions'));
    }
    return next();
  };
};
