import assert from 'node:assert/strict';
import { test } from 'node:test';
import { club } from './helpers/fixtures.js';

test('T10 Спортсмен видит свою заявку на старт', async t => {
  const { event, register, request, member } = await club(t);
  const row = await register(await event());
  assert.equal(row.status, 'requested');
  assert.equal((await request('GET', '/registrations/me', 200, member))[0].id, row.id);
});

test('T11 Повторная регистрация отклоняется', async t => {
  const { event, register, pool } = await club(t);
  const id = await event();
  await register(id);
  await register(id, 409);
  assert.equal((await pool.query('SELECT id FROM event_registrations')).rowCount, 1);
});

test('T12 Без членства зарегистрироваться нельзя', async t => {
  const { event, register } = await club(t, false);
  assert.equal((await register(await event(), 403)).error.code, 'ACTIVE_ATHLETE_REQUIRED');
});

test('T13 Подтверждённую заявку нельзя вернуть в начальное состояние', async t => {
  const { confirmed, change, pool } = await club(t);
  const row = await confirmed();
  assert.equal(row.status, 'confirmed');
  await change(row.id, 'requested', 409);
  assert.equal((await pool.query('SELECT status FROM event_registrations')).rows[0].status, 'confirmed');
});
