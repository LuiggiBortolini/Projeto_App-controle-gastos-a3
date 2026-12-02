const request = require('supertest');
const express = require('express');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const app = require('../src/app');
const { createLimiter } = require('../src/middlewares/security');

describe('Cabeçalhos de segurança (helmet)', () => {
  test('envia nosniff e não revela o Express', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('Rate limit', () => {
  test('depois do limite devolve 429 no formato padrão de erro', async () => {
    const mini = express();
    mini.use(createLimiter({ windowMs: 60000, max: 3, message: 'Muitas requisições', skipInTest: false }));
    mini.get('/x', (req, res) => res.json({ ok: true }));

    for (let i = 0; i < 3; i++) {
      expect((await request(mini).get('/x')).status).toBe(200);
    }
    const res = await request(mini).get('/x');
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ error: 'Muitas requisições' });
  });
});
