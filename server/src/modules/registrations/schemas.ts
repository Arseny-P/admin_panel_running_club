import { z } from 'zod';
import { filters } from '../../schemas.js';

export const status = z.enum(['requested', 'confirmed', 'cancelled', 'finished', 'dnf', 'dns']);
export type RegStatus = z.infer<typeof status>;

export const registrationCreate = z.object({ bibNumber: z.string().trim().max(100).nullable().default(null) }).strict();
export const statusPatch = z.object({ status, bibNumber: z.string().trim().max(100).nullable().optional() }).strict();
export const registrationFilters = filters.pick({ athleteId: true, eventId: true });
