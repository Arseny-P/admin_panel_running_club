import assert from 'node:assert/strict';
import { test } from 'node:test';
import { application, club, profile } from './helpers/fixtures.js';

test('T04 Заявка попадает в очередь на рассмотрение', async t => {
  const { request, member, admin } = await club(t, false);
  const row = await request('POST', application, 201, member, profile);
  assert.equal(row.status, 'pending');
  assert.equal((await request('GET', application, 200, admin))[0].id, row.id);
});

test('T05 В очереди нельзя оставить вторую заявку', async t => {
  const { request, member, admin } = await club(t, false);
  await request('POST', application, 201, member, profile);
  await request('POST', application, 409, member, profile);
  assert.equal((await request('GET', application, 200, admin)).length, 1);
});

test('T06 Повторное вступление сохраняет профиль и финиши', async t => {
  const { request, member, result, join, pool, user } = await club(t);
  const finish = await result(1200);
  const athlete = async () => (await pool.query('SELECT id, left_on FROM athletes WHERE user_id=$1', [user.id])).rows[0];
  const before = await athlete();
  assert.equal(before.left_on, null);
  await request('POST', '/membership/me/leave', 200, member);
  assert.ok((await athlete()).left_on);
  await join();
  assert.deepEqual(await athlete(), before);
  assert.equal((await request('GET', '/results?athleteId=' + before.id, 200, member))[0].id, finish.id);
});
