const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const { __authMock: authMock } = require('./mocks/firebase');
const app = require('../src/app');

beforeEach(() => {
  authMock.createUser.mockReset();
  authMock.setCustomUserClaims.mockClear();
});

describe('POST /api/auth/register', () => {
  test('cria o usuário e devolve 201', async () => {
    authMock.createUser.mockResolvedValueOnce({ uid: 'novo-uid', email: 'novo@teste.com' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'novo@teste.com', password: '123456', name: 'Novo' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ uid: 'novo-uid', email: 'novo@teste.com', role: 'user' });
    expect(authMock.setCustomUserClaims).toHaveBeenCalledWith('novo-uid', { role: 'user' });
  });

  test('e-mail inválido devolve 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'abc', password: '123456' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Dados inválidos');
  });

  test('senha curta devolve 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('e-mail já cadastrado devolve 409', async () => {
    authMock.createUser.mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'auth/email-already-exists' }));

    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com', password: '123456' });
    expect(res.status).toBe(409);
  });
});
