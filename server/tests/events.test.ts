import assert from 'node:assert/strict';
import { test } from 'node:test';
import { club, race } from './helpers/fixtures.js';

test('T07 Новый забег появляется в календаре', async t => {
  const { event, request, member } = await club(t);
  const id = await event();
  const [row] = await request('GET', '/events', 200, member);
  assert.equal(row.id, id);
  assert.equal(row.distanceM, race.distanceM);
});

test('T08 Отрицательная дистанция отклоняется', async t => {
  const { request, admin, pool } = await club(t);
  await request('POST', '/events', 400, admin, { ...race, distanceM: -1 });
  assert.equal((await pool.query('SELECT id FROM events')).rowCount, 0);
});

test('T09 Название, дата и дистанция уникальны вместе', async t => {
  const { request, admin, pool } = await club(t);
  await request('POST', '/events', 201, admin, race);
  await request('POST', '/events', 409, admin, { ...race, location: 'Парк' });
  assert.equal((await pool.query('SELECT id FROM events')).rowCount, 1);
});
