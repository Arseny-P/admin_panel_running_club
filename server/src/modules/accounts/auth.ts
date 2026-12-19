import jwt from 'jsonwebtoken';
import type { RequestHandler, Response } from 'express';
import type { Pool } from 'pg';
import { ApiError } from '../../errors.js';
import type { User } from './queries.js';
import { findUserById } from './queries.js';

export function signToken(user: User, secret: string): string {
  return jwt.sign({}, secret, { algorithm: 'HS256', subject: String(user.id), expiresIn: '8h', issuer: 'runclub', audience: 'runclub-api' });
}
export function authenticate(pool: Pool, secret: string): RequestHandler {
  return async (req, res, next) => {
    const token = /^Bearer ([^ ]+)$/.exec(req.headers.authorization ?? '')?.[1];
    if (!token) throw new ApiError(401, 'UNAUTHORIZED', 'Bearer token required');
    let userId: number;
    try {
      const payload = jwt.verify(token, secret, { algorithms: ['HS256'], issuer: 'runclub', audience: 'runclub-api' });
      if (typeof payload === 'string' || !payload.sub || !/^[1-9]\d*$/.test(payload.sub)) throw new Error();
      userId = Number(payload.sub);
      if (!Number.isSafeInteger(userId)) throw new Error();
    } catch { throw new ApiError(401, 'UNAUTHORIZED', 'Invalid or expired token'); }
    const user = await findUserById(pool, userId);
    if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Account no longer exists');
    res.locals.user = user;
    next();
  };
}
export function currentUser(res: Response): User { return res.locals.user as User; }
export const adminOnly: RequestHandler = (_req, res, next) => {
  if (currentUser(res).role !== 'admin') throw new ApiError(403, 'FORBIDDEN', 'Administrator access required');
  next();
};
