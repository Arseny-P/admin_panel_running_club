import type { ErrorRequestHandler } from 'express';
import { z } from 'zod';

export class ApiError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string) {
    super(message);
  }
}
export function missing(): never { throw new ApiError(404, 'NOT_FOUND', 'Resource not found'); }
export function conflict(message: string): never { throw new ApiError(409, 'CONFLICT', message); }
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof z.ZodError) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid input',
      details: error.issues.map(i => ({ path: i.path, message: i.message })) } });
    return;
  }
  if (error instanceof ApiError) {
    res.status(error.status).json({ error: { code: error.code, message: error.message } });
    return;
  }
  const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
  if (typeof code === 'string' && ['23505', '23503', '23514', '23P01', '40001', '40P01'].includes(code)) {
    res.status(409).json({ error: { code: 'CONFLICT', message: 'The change conflicts with existing data' } });
    return;
  }
  const status = error && typeof error === 'object' && 'status' in error ? error.status : undefined;
  if (status === 400 || status === 413 || status === 415) {
    res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Expected valid JSON within the 32 KB limit' } });
    return;
  }
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
};
