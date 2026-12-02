const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const db = require('../src/config/db');
const app = require('../src/app');

const auth = { Authorization: 'Bearer token-user' };

beforeEach(() => db.query.mockReset());

describe('Categorias', () => {
  test('GET lista as categorias do usuário do token', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ id: 1, name: 'Mercado', type: 'expense' }] });

    const res = await request(app).get('/api/categories').set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(db.query.mock.calls[0][1][0]).toBe('user-uid'); // sempre filtra pelo uid do token
  });

  test('GET com type inválido devolve 400', async () => {
    const res = await request(app).get('/api/categories?type=xyz').set(auth);
    expect(res.status).toBe(400);
  });

  test('POST sem name devolve 400 com details', async () => {
    const res = await request(app).post('/api/categories').set(auth).send({ type: 'expense' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Dados inválidos');
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  test('POST válido devolve 201', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ id: 1, name: 'Lazer', type: 'expense' }] });

    const res = await request(app).post('/api/categories').set(auth).send({ name: 'Lazer', type: 'expense' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Lazer');
  });

  test('POST com nome duplicado devolve 409', async () => {
    db.query.mockRejectedValueOnce(Object.assign(new Error('dup'), { code: '23505' }));

    const res = await request(app).post('/api/categories').set(auth).send({ name: 'Lazer', type: 'expense' });
    expect(res.status).toBe(409);
  });

  test('PUT trocando o type de categoria com lançamentos devolve 409', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ id: 1, name: 'Mercado', type: 'expense' }] }) // findById
      .mockResolvedValueOnce({ rows: [{ count: '2' }] }); // countTransactions

    const res = await request(app).put('/api/categories/1').set(auth).send({ type: 'income' });
    expect(res.status).toBe(409);
  });

  test('GET sem token devolve 401', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(401);
  });
});
