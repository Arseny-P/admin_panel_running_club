import { z } from 'zod';
import { distance } from '../../schemas.js';

const maxFinishTimeSec = 100 * 365.25 * 24 * 60 * 60;

export const resultCreate = z.object({
  finishTimeSec: z.number().positive().lt(maxFinishTimeSec).multipleOf(0.000001),
  placeOverall: distance.nullable().default(null), isVerified: z.boolean().default(false),
}).strict();
export const resultPatch = z.object({
  finishTimeSec: resultCreate.shape.finishTimeSec, placeOverall: distance.nullable(), isVerified: z.boolean(),
}).strict().partial().refine(v => Object.keys(v).length > 0, 'At least one field is required');

