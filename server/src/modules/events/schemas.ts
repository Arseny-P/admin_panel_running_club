import { z } from 'zod';
import { date, distance, nonnegative, surface, text } from '../../schemas.js';

export const eventCreate = z.object({
  name: text, eventDate: date, location: z.string().trim().max(500).default(''),
  distanceM: distance, surface, elevationGainM: nonnegative.default(0), isRecordEligible: z.boolean().default(true),
}).strict();
export const eventPatch = z.object({
  name: text, eventDate: date, location: z.string().trim().max(500), distanceM: distance,
  surface, elevationGainM: nonnegative, isRecordEligible: z.boolean(),
}).strict().partial().refine(v => Object.keys(v).length > 0, 'At least one field is required');
