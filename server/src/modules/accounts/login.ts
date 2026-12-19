import type { Pool } from 'pg';
import type { z } from 'zod';
import { ApiError } from '../../errors.js';
import { signToken } from './auth.js';
import { hashPassword, verifyPassword } from './passwords.js';
import { findUserByEmail } from './queries.js';
import type { login } from './schemas.js';

export function createLogin(pool: Pool, secret: string) {
  const dummyHash = hashPassword('invalid-login-placeholder');

  return async (input: z.infer<typeof login>) => {
    const row = await findUserByEmail(pool, input.email);
    const valid = await verifyPassword(input.password, row?.passwordHash ?? await dummyHash);
    if (!row || !valid) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    const { passwordHash: _hash, ...user } = row;
    return { token: signToken(user, secret), user };
  };
}
