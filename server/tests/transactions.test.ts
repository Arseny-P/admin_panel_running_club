import assert from 'node:assert/strict';
import { test } from 'node:test';
import { club } from './helpers/fixtures.js';

test('T24 Изменение времени утверждённого рекорда откатывается', async t => {
  const { request, admin, result, ratify, pool } = await club(t);
  const row = await result(1200);
  const record = await ratify(row.id);
  await request('PATCH', '/results/' + row.id, 409, admin, { finishTimeSec: 1100 });
  const stored = await pool.query('SELECT extract(epoch FROM finish_time)::int AS seconds FROM results WHERE id=$1', [row.id]);
  assert.equal(stored.rows[0].seconds, 1200);
  assert.deepEqual(await request('GET', '/records', 200, admin), [record]);
});

test('T25 Два конкурентных утверждения оставляют один лучший рекорд', async t => {
  const { result, ratify, request, member } = await club(t);
  const slower = await result(1200);
  const faster = await result(1180);
  await Promise.all([ratify(slower.id, [201, 409]), ratify(faster.id)]);
  const records = await request('GET', '/records', 200, member);
  assert.equal(records.length, 1);
  assert.equal(records[0].resultId, faster.id);
  assert.equal(records[0].recordTimeSec, 1180);
});
