import supertest from 'supertest';
import { app, cleanDatabase, getAuthToken, createTestIntegration } from './setup';

const request = supertest(app);

let token: string;
let integrationId: number;

beforeEach(async () => {
  await cleanDatabase();
  token = await getAuthToken('webhooktest@syncforge.io', 'testpass');
  integrationId = await createTestIntegration(token);
});

describe('Webhooks API', () => {
  test('receive a webhook event without authentication', async () => {
    const res = await request
      .post(`/api/webhooks/${integrationId}`)
      .send({
        eventType: 'employee.created',
        data: { employeeId: 'EMP100', name: 'Alice Johnson', department: 'HR' },
      });

    expect(res.status).toBe(201);
    expect(res.body.eventType).toBe('employee.created');
    expect(res.body.integrationId).toBe(integrationId);
  });

  test('webhook creates a stored event with processed status', async () => {
    const res = await request
      .post(`/api/webhooks/${integrationId}`)
      .send({
        eventType: 'employee.updated',
        data: { employeeId: 'EMP200', field: 'title', newValue: 'Manager' },
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('processed');
    expect(res.body.processedAt).toBeTruthy();
    expect(res.body).toHaveProperty('id');
  });

  test('list webhook events with authentication', async () => {
    // Create some webhook events
    await request
      .post(`/api/webhooks/${integrationId}`)
      .send({ eventType: 'employee.created', data: { id: 1 } });

    await request
      .post(`/api/webhooks/${integrationId}`)
      .send({ eventType: 'employee.terminated', data: { id: 2 } });

    const res = await request
      .get(`/api/webhooks/${integrationId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });
});
