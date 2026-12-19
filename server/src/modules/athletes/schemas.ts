import { z } from 'zod';
import { date, sex, text } from '../../schemas.js';

export const athleteProfile = z.object({
  fullName: text, birthDate: date.refine(value => !value.startsWith('0000-'), 'Invalid birth year'), sex,
}).strict();
