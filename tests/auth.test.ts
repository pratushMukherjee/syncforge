import supertest from 'supertest';
import { app, cleanDatabase } from './setup';

const request = supertest(app);

beforeEach(async () => {
  await cleanDatabase();
});

describe('Auth API', () => {
  test('register a new user and receive a token', async () => {
    const res = await request
      .post('/api/auth/register')
      .send({ email: 'newuser@syncforge.io', password: 'password123', role: 'editor' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('newuser@syncforge.io');
    expect(res.body.user.role).toBe('editor');
  });

  test('login with valid credentials returns a token', async () => {
    // First register
    await request
      .post('/api/auth/register')
      .send({ email: 'login@syncforge.io', password: 'mypassword' });

    // Then login
    const res = await request
      .post('/api/auth/login')
      .send({ email: 'login@syncforge.io', password: 'mypassword' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('login@syncforge.io');
  });

  test('login with invalid credentials returns 401', async () => {
    // Register a user
    await request
      .post('/api/auth/register')
      .send({ email: 'secure@syncforge.io', password: 'correctpassword' });

    // Attempt login with wrong password
    const res = await request
      .post('/api/auth/login')
      .send({ email: 'secure@syncforge.io', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });
});
