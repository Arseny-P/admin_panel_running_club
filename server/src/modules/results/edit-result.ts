import type { Pool } from 'pg';
import type { z } from 'zod';
import { domainWrite } from '../../db.js';
import { assertRecordIntegrity } from '../records/integrity.js';
import { getResultForUpdate, updateResult } from './queries.js';
import type { resultPatch } from './schemas.js';

export function editResult(pool: Pool, id: number, input: z.infer<typeof resultPatch>) {
  return domainWrite(pool, async db => {
    const previous = await getResultForUpdate(db, id);
    const result = await updateResult(db, id, {
      finishTimeSec: input.finishTimeSec ?? previous.finishTimeSec,
      placeOverall: input.placeOverall === undefined ? previous.placeOverall : input.placeOverall,
      isVerified: input.isVerified ?? previous.isVerified,
    });
    await assertRecordIntegrity(db);
    return result;
  });
}
