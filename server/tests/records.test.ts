import assert from 'node:assert/strict';
import { test } from 'node:test';
import { club } from './helpers/fixtures.js';

test('T17 Первый рекорд категории становится действующим', async t => {
  const { result, ratify, request, member } = await club(t);
  const record = await ratify((await result(1200)).id);
  assert.equal(record.recordTimeSec, 1200);
  assert.deepEqual(await request('GET', '/records', 200, member), [record]);
});

test('T18 Улучшение сохраняет побитый рекорд в истории', async t => {
  const { result, ratify, request, member } = await club(t);
  const old = await ratify((await result(1200)).id);
  const current = await ratify((await result(1180)).id);
  assert.deepEqual(await request('GET', '/records/history', 200, member), [{ ...old, isCurrent: false }, current]);
  assert.deepEqual(await request('GET', '/records', 200, member), [current]);
});

test('T19 Равное, худшее, несверённое и недопущенное время не заменяют рекорд', async t => {
  const { result, ratify, request, member } = await club(t);
  const current = await ratify((await result(1200)).id);
  for (const row of [await result(1200), await result(1201), await result(1190, false), await result(1180, true, false)]) {
    await ratify(row.id, 409);
  }
  assert.deepEqual(await request('GET', '/records/history', 200, member), [current]);
});
