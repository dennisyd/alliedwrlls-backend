import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';

import { IdempotencyKeyModel } from '../models/idempotency-key.model.js';

const IDEMPOTENCY_HEADER = 'idempotency-key';

export const idempotencyMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const key = req.header(IDEMPOTENCY_HEADER);
  if (!key) return next();

  if (!req.authUser) {
    return next(createHttpError(401, 'Authentication required for idempotent requests'));
  }

  const existing = await IdempotencyKeyModel.findOne({ key }).lean();
  if (existing) {
    res.status(existing.statusCode).json(existing.responseBody);
    return;
  }

  req.idempotencyKey = key;
  next();
};

export const persistIdempotentResponse = async (
  req: Request,
  statusCode: number,
  responseBody: Record<string, unknown> | null
) => {
  if (!req.idempotencyKey) return;

  await IdempotencyKeyModel.create({
    key: req.idempotencyKey,
    method: req.method,
    path: req.path,
    statusCode,
    responseBody,
    userId: req.authUser?.sub,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24) // 24h
  });
};
