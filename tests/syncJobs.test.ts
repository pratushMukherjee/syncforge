import supertest from 'supertest';
import { app, cleanDatabase, getAuthToken, createTestIntegration } from './setup';

const request = supertest(app);

let token: string;
let integrationId: number;

beforeEach(async () => {
  await cleanDatabase();
  token = await getAuthToken('synctest@syncforge.io', 'testpass');
  integrationId = await createTestIntegration(token);
});

describe('Sync Jobs API', () => {
  test('trigger a sync job', async () => {
    const res = await request
      .post('/api/sync')
      .set('Authorization', `Bearer ${token}`)
      .send({ integrationId });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.integrationId).toBe(integrationId);
  });

  test('list sync jobs for an integration', async () => {
    // Trigger two sync jobs
    await request
      .post('/api/sync')
      .set('Authorization', `Bearer ${token}`)
      .send({ integrationId });

    await request
      .post('/api/sync')
      .set('Authorization', `Bearer ${token}`)
      .send({ integrationId });

    const res = await request
      .get(`/api/sync/${integrationId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });

  test('triggered sync job completes with status completed', async () => {
    const triggerRes = await request
      .post('/api/sync')
      .set('Authorization', `Bearer ${token}`)
      .send({ integrationId });

    expect(triggerRes.body.status).toBe('completed');
    expect(triggerRes.body.recordsProcessed).toBeGreaterThanOrEqual(50);
    expect(triggerRes.body.completedAt).toBeTruthy();
  });
});
