import { z } from 'zod';

import { athleteProfile } from '../athletes/schemas.js';

export const role = z.enum(['member', 'admin']);

export const email = z.email().max(254).transform(v => v.trim().toLowerCase());
export const password = z.string().min(8).max(256);
export const login = z.object({ email, password: z.string().min(1).max(256) }).strict();

export const registration = z.object({ email, password }).strict();
export const adminCreate = z.object({ email, password, role: z.literal('admin'), athlete: athleteProfile }).strict();

export const userPatch = z.object({ role }).strict();
