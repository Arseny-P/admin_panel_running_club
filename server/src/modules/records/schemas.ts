import { z } from 'zod';
import { id } from '../../schemas.js';

export const recordCreate = z.object({ resultId: id }).strict();
