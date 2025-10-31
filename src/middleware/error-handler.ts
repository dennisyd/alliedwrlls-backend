import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';

import { logger } from '../config/logger.js';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const error =
    createHttpError.isHttpError(err) && err.expose
      ? err
      : createHttpError(500, 'Unexpected error');

  if (!createHttpError.isHttpError(err) || error.status >= 500) {
    logger.error({ err }, 'Unhandled error');
  }

  res.status(error.status).json({
    code: error.status,
    message: error.message,
    details:
      createHttpError.isHttpError(err) && err.expose ? err.details : undefined,
    traceId: res.locals.traceId
  });
};
