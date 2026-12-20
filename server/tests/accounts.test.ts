import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setup } from './helpers/server.js';
import { club, credentials, race } from './helpers/fixtures.js';

test('T01 Регистрация и вход с действующим токеном', async t => {
  const { request } = await setup(t);
  const { user } = await request('POST', '/auth/register', 201, '', credentials);
  assert.equal(user.role, 'member');
  const { token } = await request('POST', '/auth/login', 200, '', credentials);
  assert.deepEqual(await request('GET', '/auth/me', 200, token), user);
});

test('T02 Повторный email не создаёт дубликат', async t => {
  const { request, pool } = await setup(t);
  await request('POST', '/auth/register', 201, '', credentials);
  await request('POST', '/auth/register', 409, '', credentials);
  assert.equal((await pool.query('SELECT id FROM users')).rowCount, 1);
});

test('T03 Только администратор может создавать забеги', async t => {
  const { request, member, pool } = await club(t);
  await request('POST', '/events', 401, '', race);
  await request('POST', '/events', 403, member, race);
  assert.equal((await pool.query('SELECT id FROM events')).rowCount, 0);
});
