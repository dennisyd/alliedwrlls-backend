import type { AuthUser } from '../utils/tokens.js';

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
      idempotencyKey?: string;
    }
  }
}

export {};
