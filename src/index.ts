import http from 'http';

import { createApp } from './app/app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { logger } from './config/logger.js';

const start = async () => {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    logger.info(`Server listening on port ${env.PORT}`);
  });
};

start().catch((error) => {
  logger.error({ error }, 'Fatal startup error');
  process.exit(1);
});
