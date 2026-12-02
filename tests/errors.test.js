const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const app = require('../src/app');

describe('Tratamento de erros', () => {
  test('JSON malformado devolve 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{ email: ');
    expect(res.status).toBe(400);
  });

  test('corpo acima de 100kb devolve 413', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@b.com', password: 'x'.repeat(200000) });
    expect(res.status).toBe(413);
    expect(res.body.error).toBe('Corpo da requisição grande demais');
  });
});
