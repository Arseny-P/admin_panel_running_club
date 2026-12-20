import type { TestContext } from 'node:test';
import { createAdmin } from '../../src/modules/accounts/manage-accounts.js';
import { setup } from './server.js';

export const profile = { fullName: 'Ирина Белова', birthDate: '1997-03-22', sex: 'F' } as const;
export const credentials = { email: 'member@example.com', password: 'LocalTest42' };
export const application = '/membership/applications';
export const race = { name: 'Пятёрка', eventDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), distanceM: 5000, surface: 'road' };

export async function club(t: TestContext, active = true) {
  const { pool, request } = await setup(t);
  const login = { ...credentials, email: 'admin@example.com' };
  await createAdmin(pool, { ...login, role: 'admin', athlete: { ...profile, fullName: 'Анна Орлова' } });
  const admin: string = (await request('POST', '/auth/login', 200, '', login)).token;
  const { token, user } = await request('POST', '/auth/register', 201, '', credentials);
  const member: string = token;
  async function join() {
    const { id } = await request('POST', application, 201, member, profile);
    await request('PATCH', application + '/' + id, 200, admin, { status: 'approved' });
  }
  if (active) await join();
  let n = 0;
  async function event(eligible = true, distanceM = 5000): Promise<number> {
    const input = { ...race, distanceM, name: 'Старт ' + ++n, isRecordEligible: eligible };
    return (await request('POST', '/events', 201, admin, input)).id;
  }
  const register = (id: number, status = 201) => request('POST', '/events/' + id + '/registrations', status, member, {});
  const change = (id: number, status: string, code = 200) =>
    request('PATCH', '/registrations/' + id + '/status', code, admin, { status });
  async function confirmed(eligible = true, distanceM = 5000) {
    const registration = await register(await event(eligible, distanceM));
    return change(registration.id, 'confirmed');
  }
  async function result(seconds: number, verified = true, eligible = true, distanceM = 5000) {
    const { id } = await confirmed(eligible, distanceM);
    return request('POST', '/registrations/' + id + '/result', 201, admin,
      { finishTimeSec: seconds, isVerified: verified });
  }
  const ratify = (resultId: number, status: number | number[] = 201) =>
    request('POST', '/records', status, admin, { resultId });
  return { pool, request, admin, member, user, join, event, register, change, confirmed, result, ratify };
}
