const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const db = require('../src/config/db');
const app = require('../src/app');

const auth = { Authorization: 'Bearer token-user' };

beforeEach(() => db.query.mockReset());

describe('Lançamentos', () => {
  test('POST com amount negativo devolve 400', async () => {
    const res = await request(app)
      .post('/api/transactions').set(auth)
      .send({ category_id: 1, description: 'Teste', amount: -5 });
    expect(res.status).toBe(400);
  });

  test('POST com categoria inexistente devolve 400', async () => {
    db.query.mockResolvedValueOnce({ rows: [] }); // categories.findById

    const res = await request(app)
      .post('/api/transactions').set(auth)
      .send({ category_id: 99, description: 'Teste', amount: 10 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Categoria inexistente');
  });

  test('POST válido devolve 201', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ id: 1, name: 'Mercado', type: 'expense' }] }) // categories.findById
      .mockResolvedValueOnce({ rows: [{ id: 10 }] }) // INSERT ... RETURNING id
      .mockResolvedValueOnce({ rows: [{ id: 10, description: 'Mercado', amount: '152.90' }] }); // findById

    const res = await request(app)
      .post('/api/transactions').set(auth)
      .send({ category_id: 1, description: 'Mercado', amount: 152.9 });
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(10);
  });

  test('GET lista com paginação', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ count: '3' }] }) // total
      .mockResolvedValueOnce({ rows: [{ id: 1 }, { id: 2 }] }); // página

    const res = await request(app).get('/api/transactions?page=1&limit=2').set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    expect(res.body.data).toHaveLength(2);
  });

  test('GET com limit acima de 100 devolve 400', async () => {
    const res = await request(app).get('/api/transactions?limit=500').set(auth);
    expect(res.status).toBe(400);
  });

  test('GET com page 0 devolve 400', async () => {
    const res = await request(app).get('/api/transactions?page=0').set(auth);
    expect(res.status).toBe(400);
  });

  test('DELETE de lançamento inexistente devolve 404', async () => {
    db.query.mockResolvedValueOnce({ rowCount: 0 });

    const res = await request(app).delete('/api/transactions/1').set(auth);
    expect(res.status).toBe(404);
  });
});
