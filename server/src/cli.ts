import { z } from 'zod';
import { createPool, migrate } from './db.js';
import { createAdmin } from './modules/accounts/manage-accounts.js';
import { adminCreate } from './modules/accounts/schemas.js';

async function main() {
  const url = z.url().parse(process.env.DATABASE_URL);
  const pool = createPool(url);
  try {
    switch (process.argv[2]) {
      case 'migrate': await migrate(pool); console.log('Migrations applied'); break;
      case 'admin': {
        const input = adminCreate.safeParse({
          email: process.env.ADMIN_EMAIL,
          password: process.env.ADMIN_PASSWORD,
          role: 'admin',
          athlete: {
            fullName: process.env.ADMIN_FULL_NAME,
            birthDate: process.env.ADMIN_BIRTH_DATE,
            sex: process.env.ADMIN_SEX,
          },
        });
        if (!input.success) {
          console.error('Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_FULL_NAME, ADMIN_BIRTH_DATE (YYYY-MM-DD) and ADMIN_SEX (M/F).');
          process.exitCode = 1;
          break;
        }
        await createAdmin(pool, input.data);
        console.log('Administrator and athlete profile created');
        break;
      }
      default: throw new Error('Unknown command');
    }
  } finally { await pool.end(); }
}
main().catch(() => {
  console.error('Command failed. Check configuration, input, database availability and existing data.');
  process.exitCode = 1;
});
