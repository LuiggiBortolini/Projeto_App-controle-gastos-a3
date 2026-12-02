const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const db = require('../src/config/db');
const app = require('../src/app');

beforeEach(() => db.query.mockReset());

describe('GET /api/health/db', () => {
  test('banco no ar devolve 200', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });
    const res = await request(app).get('/api/health/db');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'ok' });
  });

  test('banco fora do ar devolve 503', async () => {
    db.query.mockRejectedValueOnce(new Error('connection refused'));
    const res = await request(app).get('/api/health/db');
    expect(res.status).toBe(503);
    expect(res.body.database).toBe('indisponível');
  });
});
