import type { NextFunction, Request, RequestHandler, Response } from 'express';

export const asyncHandler =
  <TParams, TRes, TReq, TLocals>(
    handler: (
      req: Request<TParams, TRes, TReq, TLocals>,
      res: Response,
      next: NextFunction
    ) => Promise<unknown>
  ): RequestHandler<TParams, TRes, TReq, TLocals> =>
  async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      next(error);
    }
  };
