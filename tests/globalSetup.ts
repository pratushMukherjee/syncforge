import { execSync } from 'child_process';
import path from 'path';

export default async function globalSetup(): Promise<void> {
  process.env.DATABASE_URL = 'file:./test.db';

  // Push schema to create/reset the test database
  execSync('npx prisma db push --force-reset --accept-data-loss', {
    env: {
      ...process.env,
      DATABASE_URL: 'file:./test.db',
      PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION: 'yes',
    },
    cwd: path.resolve(__dirname, '..'),
    stdio: 'pipe',
  });
}
