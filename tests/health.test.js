const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const app = require('../src/app');

describe('API básica', () => {
  test('GET /api/health responde 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('rota inexistente responde 404', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
  });

  test('GET /api/me sem token responde 401', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
  });

  test('GET /api/me com token inválido responde 401', async () => {
    const res = await request(app).get('/api/me').set('Authorization', 'Bearer xxx');
    expect(res.status).toBe(401);
  });

  test('GET /api/me com token de usuário responde 200 e role user', async () => {
    const res = await request(app).get('/api/me').set('Authorization', 'Bearer token-user');
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('user');
  });

  test('documentação Swagger está disponível', async () => {
    const res = await request(app).get('/api/docs/');
    expect(res.status).toBe(200);
  });
});
