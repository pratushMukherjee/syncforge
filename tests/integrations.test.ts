import supertest from 'supertest';
import { app, cleanDatabase, getAuthToken } from './setup';

const request = supertest(app);

let token: string;

beforeEach(async () => {
  await cleanDatabase();
  token = await getAuthToken('inttest@syncforge.io', 'testpass');
});

describe('Integrations API', () => {
  test('create a new integration', async () => {
    const res = await request
      .post('/api/integrations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'SAP HR Sync',
        sourceSystem: 'SAP HR',
        targetSystem: 'Internal DB',
        config: { syncInterval: '15m', retryAttempts: 3 },
      });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('SAP HR Sync');
    expect(res.body.sourceSystem).toBe('SAP HR');
    expect(res.body.targetSystem).toBe('Internal DB');
    expect(res.body.status).toBe('active');
  });

  test('list integrations for authenticated user', async () => {
    // Create two integrations
    await request
      .post('/api/integrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Integration 1', sourceSystem: 'Src1', targetSystem: 'Tgt1', config: {} });

    await request
      .post('/api/integrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Integration 2', sourceSystem: 'Src2', targetSystem: 'Tgt2', config: {} });

    const res = await request
      .get('/api/integrations')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });

  test('get integration by ID', async () => {
    const createRes = await request
      .post('/api/integrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Specific Integration', sourceSystem: 'Workday', targetSystem: 'Payroll', config: { key: 'value' } });

    const id = createRes.body.id;

    const res = await request
      .get(`/api/integrations/${id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Specific Integration');
    expect(res.body.id).toBe(id);
  });

  test('delete an integration', async () => {
    const createRes = await request
      .post('/api/integrations')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'To Delete', sourceSystem: 'Src', targetSystem: 'Tgt', config: {} });

    const id = createRes.body.id;

    const res = await request
      .delete(`/api/integrations/${id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Integration deleted successfully.');

    // Verify it's gone
    const getRes = await request
      .get(`/api/integrations/${id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(getRes.status).toBe(404);
  });
});
