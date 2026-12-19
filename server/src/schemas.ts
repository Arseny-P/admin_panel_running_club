import { z } from 'zod';

export const id = z.number().int().positive().max(9999999999);
export const pathId = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(id);
export const distance = z.number().int().positive().max(999999999);
export const nonnegative = z.number().int().min(0).max(999999999);
export const sex = z.enum(['M', 'F']);
export const surface = z.enum(['road', 'track', 'trail', 'cross']);
export const date = z.iso.date();
export const text = z.string().trim().min(1).max(300);
const queryId = pathId.optional();
export const filters = z.object({
  athleteId: queryId, eventId: queryId,
  distanceM: z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(distance).optional(),
  sex: sex.optional(), surface: surface.optional(),
}).strict();
