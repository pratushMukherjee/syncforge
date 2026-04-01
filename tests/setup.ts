// MUST set DATABASE_URL before any module imports that use Prisma
process.env.DATABASE_URL = 'file:./test.db';

import { PrismaClient } from '@prisma/client';
import supertest from 'supertest';
import app from '../src/app';

const prisma = new PrismaClient();

afterAll(async () => {
  await prisma.$disconnect();
});

export async function cleanDatabase(): Promise<void> {
  await prisma.webhookEvent.deleteMany();
  await prisma.syncJob.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.user.deleteMany();
}

export async function getAuthToken(
  email = 'testuser@syncforge.io',
  password = 'testpass123'
): Promise<string> {
  const res = await supertest(app)
    .post('/api/auth/register')
    .send({ email, password, role: 'admin' });

  return res.body.token as string;
}

export async function createTestIntegration(token: string): Promise<number> {
  const res = await supertest(app)
    .post('/api/integrations')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Test Integration',
      sourceSystem: 'Test Source',
      targetSystem: 'Test Target',
      config: { syncInterval: '5m' },
    });

  return res.body.id as number;
}

export { prisma, app };
