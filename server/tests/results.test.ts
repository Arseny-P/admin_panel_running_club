import assert from 'node:assert/strict';
import { test } from 'node:test';
import { club } from './helpers/fixtures.js';

test('T14 Внесение времени одновременно отмечает финиш', async t => {
  const { result, pool } = await club(t);
  const row = await result(1200.5);
  assert.equal(row.finishTimeSec, 1200.5);
  const db = await pool.query('SELECT status FROM event_registrations WHERE id=$1', [row.registrationId]);
  assert.equal(db.rows[0].status, 'finished');
});

test('T15 Заявка без подтверждения не получает результат', async t => {
  const { request, admin, event, register, pool } = await club(t);
  const { id } = await register(await event());
  await request('POST', '/registrations/' + id + '/result', 409, admin, { finishTimeSec: 1234 });
  assert.equal((await pool.query('SELECT id FROM results')).rowCount, 0);
});

test('T16 Личный рекорд учитывает только сверённые результаты', async t => {
  const { request, member, result, pool, user } = await club(t);
  await result(1250);
  const best = await result(1199);
  await result(1100, false);
  const longer = await result(2500, true, true, 10000);
  const { id } = (await pool.query('SELECT id FROM athletes WHERE user_id=$1', [user.id])).rows[0];
  const rows = await request('GET', '/athletes/' + id + '/personal-bests', 200, member);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].id, best.id);
  assert.equal(rows[1].id, longer.id);
});
