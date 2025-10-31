import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { env, isProduction } from '../config/env.js';
import { errorHandler } from '../middleware/error-handler.js';
import { notFoundHandler } from '../middleware/not-found-handler.js';
import { rateLimiter } from '../middleware/rate-limiter.js';
import { router } from '../routes/index.js';

export const createApp = (): express.Application => {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    cors({
      origin: env.APP_BASE_URL,
      credentials: true
    })
  );

  app.use(helmet());
  app.use(rateLimiter);
  app.use(morgan(isProduction ? 'combined' : 'dev'));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use(compression());

  app.use('/api/v1', router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
