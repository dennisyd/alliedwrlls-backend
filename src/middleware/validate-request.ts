import type { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

import createHttpError from 'http-errors';

interface SchemaBag {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export const validateRequest =
  ({ body, query, params }: SchemaBag) =>
  (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (body) {
        req.body = body.parse(req.body);
      }
      if (query) {
        req.query = query.parse(req.query);
      }
      if (params) {
        req.params = params.parse(req.params);
      }
      next();
    } catch (error) {
      next(createHttpError(422, 'Validation failed', { details: error }));
    }
  };
