import type { PoolClient } from 'pg';
import { hashPassword } from '../src/modules/accounts/passwords.js';
import { assertRecordIntegrity } from '../src/modules/records/integrity.js';

const names = [
  'Анна Волкова', 'Иван Орлов', 'Ирина Белова', 'Олег Лисов', 'Вера Рощина', 'Павел Соколов',
  'Мария Иванова', 'Вадим Петров', 'Елена Котова', 'Никита Рябов', 'Нина Зимина', 'Егор Громов',
  'Алла Смирнова', 'Артём Мельников', 'Ольга Морозова', 'Денис Климов', 'Юлия Галкина',
  'Михаил Зотов', 'Софья Лукина', 'Пётр Осин', 'Лидия Фролова', 'Андрей Гусев',
];

// Дни относительно загрузки, метры, покрытие, время первого финиша в секундах.
const events = [
  ['Весенний старт', -180, 5000, 'road', 1210],
  ['Городская десятка', -150, 10000, 'road', 2580],
  ['Кубок стадиона', -120, 1500, 'track', 310],
  ['Полумарафон на набережной', -90, 21097, 'road', 5500],
  ['Осенняя пятёрка', -60, 5000, 'road', 1150],
  ['Зимняя десятка', -30, 10000, 'road', 2490],
  ['Парковый кросс', -10, 8000, 'cross', 0],
  ['Лесная тропа', 14, 15000, 'trail', 0],
  ['Открытый кубок клуба', 28, 5000, 'track', 0],
  ['Большой марафон', 56, 42195, 'road', 0],
] as const;

async function people(db: PoolClient, password: string) {
  const athletes: number[] = [];
  let admin = 0;
  for (const [i, name] of names.entries()) {
    const alias = ['admin', 'organizer', 'member'][i] ?? (i === 14 ? 'former' : i === 15 ? 'pending' : 'runner' + i);
    const { rows: [user] } = await db.query(`INSERT INTO users(email,password_hash,role,created_at)
      VALUES ($1,$2,$3,CURRENT_DATE-370) RETURNING id`,
    [alias + '@example.com', await hashPassword(password), i < 2 ? 'admin' : 'member']);
    if (i === 0) admin = user.id;
    const profile = [user.id, name, (1984 + i % 16) + '-05-12', i % 2 ? 'M' : 'F'];
    if (i >= 2) {
      await db.query(`INSERT INTO membership_applications(user_id,full_name,birth_date,sex,status,submitted_at)
        VALUES ($1,$2,$3,$4,$5,CURRENT_DATE-$6::int)`,
      [...profile, i < 15 ? 'approved' : i < 18 ? 'pending' : 'rejected', i < 15 ? 365 : 1]);
    }
    if (i < 15) {
      const { rows: [athlete] } = await db.query(`INSERT INTO athletes(user_id,full_name,birth_date,sex,joined_on,left_on)
        VALUES ($1,$2,$3,$4,CURRENT_DATE-360,CASE WHEN $5 THEN CURRENT_DATE-5 END) RETURNING id`,
      [...profile, i === 14]);
      athletes.push(athlete.id);
    }
  }
  return { admin, athletes };
}

async function approve(db: PoolClient, resultId: number, admin: number) {
  await db.query(`UPDATE club_records c SET is_current=false
    FROM results r JOIN event_registrations er ON er.id=r.registration_id
    JOIN events e ON e.id=er.event_id JOIN athletes a ON a.id=er.athlete_id
    WHERE r.id=$1 AND c.is_current AND (c.distance_m,c.surface,c.sex)=(e.distance_m,e.surface,a.sex)
      AND c.record_time>r.finish_time`, [resultId]);
  await db.query(`INSERT INTO club_records(distance_m,surface,sex,result_id,record_time,set_on,ratified_by)
    SELECT e.distance_m,e.surface,a.sex,r.id,r.finish_time,e.event_date,$2
    FROM results r JOIN event_registrations er ON er.id=r.registration_id
    JOIN events e ON e.id=er.event_id JOIN athletes a ON a.id=er.athlete_id WHERE r.id=$1`, [resultId, admin]);
}

export async function populate(db: PoolClient, password: string) {
  const { admin, athletes } = await people(db, password);
  for (const [i, [name, days, distance, surface, first]] of events.entries()) {
    const { rows: [event] } = await db.query(`INSERT INTO events
      (name,event_date,distance_m,surface,is_record_eligible,location)
      VALUES ($1,CURRENT_DATE+$2::int,$3,$4,$5,$6) RETURNING id,event_date`,
    [name, days, distance, surface, surface !== 'cross', surface === 'track' ? 'Стадион' : 'Городской парк']);
    for (let j = 0; j < 5; j++) {
      const status = first ? 'finished' : days < 0 ? ['dns','dnf','dnf','dns','dnf'][j]
        : ['requested','confirmed','requested','confirmed','cancelled'][j];
      const index = i === 6 ? 10 + j : (2 * i + j) % 14;
      const { rows: [registration] } = await db.query(`INSERT INTO event_registrations
        (event_id,athlete_id,status,bib_number,created_at)
        VALUES ($1,$2,$3,$4,LEAST(CURRENT_DATE,$5::date-7)) RETURNING id`,
      [event.id, athletes[index], status, String(101 + j), event.event_date]);
      if (!first) continue;
      const { rows: [result] } = await db.query(`INSERT INTO results
        (registration_id,finish_time,place_overall,is_verified,created_at)
        VALUES ($1,$2::int * interval '1 second',$3,$4,$5::date + interval '12 hours') RETURNING id`,
      [registration.id, first + j * 25, j + 1, j !== 4, event.event_date]);
      if (j === 0 || (j === 1 && distance === 5000)) await approve(db, result.id, admin);
    }
  }
  await assertRecordIntegrity(db);
}
