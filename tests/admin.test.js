const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const db = require('../src/config/db');
const { __authMock: authMock } = require('./mocks/firebase');
const app = require('../src/app');

const admin = { Authorization: 'Bearer token-admin' };
const user = { Authorization: 'Bearer token-user' };

beforeEach(() => {
  db.query.mockReset();
  authMock.listUsers.mockReset();
  authMock.setCustomUserClaims.mockClear();
});

describe('Proteção por perfil', () => {
  test('admin acessa /api/admin/ping', async () => {
    const res = await request(app).get('/api/admin/ping').set(admin);
    expect(res.status).toBe(200);
  });

  test('usuário comum recebe 403', async () => {
    const res = await request(app).get('/api/admin/ping').set(user);
    expect(res.status).toBe(403);
  });

  test('sem token recebe 401', async () => {
    const res = await request(app).get('/api/admin/ping');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/admin/users', () => {
  test('lista usuários com o perfil de cada um', async () => {
    authMock.listUsers.mockResolvedValueOnce({
      users: [
        { uid: 'a', email: 'a@a.com', customClaims: { role: 'admin' }, disabled: false, metadata: { creationTime: 'x' } },
        { uid: 'b', email: 'b@b.com', disabled: false, metadata: { creationTime: 'y' } },
      ],
    });

    const res = await request(app).get('/api/admin/users').set(admin);
    expect(res.status).toBe(200);
    expect(res.body.users[0].role).toBe('admin');
    expect(res.body.users[1].role).toBe('user');
    expect(res.body.nextPageToken).toBeNull();
  });

  test('usuário comum recebe 403', async () => {
    const res = await request(app).get('/api/admin/users').set(user);
    expect(res.status).toBe(403);
  });
});

describe('PUT /api/admin/users/:uid/role', () => {
  test('altera o perfil', async () => {
    const res = await request(app).put('/api/admin/users/outro-uid/role').set(admin).send({ role: 'admin' });
    expect(res.status).toBe(200);
    expect(authMock.setCustomUserClaims).toHaveBeenCalledWith('outro-uid', { role: 'admin' });
  });

  test('role inválido devolve 400', async () => {
    const res = await request(app).put('/api/admin/users/outro-uid/role').set(admin).send({ role: 'xyz' });
    expect(res.status).toBe(400);
  });

  test('não permite alterar o próprio perfil', async () => {
    const res = await request(app).put('/api/admin/users/admin-uid/role').set(admin).send({ role: 'user' });
    expect(res.status).toBe(400);
    expect(authMock.setCustomUserClaims).not.toHaveBeenCalled();
  });

  test('usuário inexistente devolve 404', async () => {
    authMock.setCustomUserClaims.mockRejectedValueOnce({ code: 'auth/user-not-found' });
    const res = await request(app).put('/api/admin/users/fantasma/role').set(admin).send({ role: 'user' });
    expect(res.status).toBe(404);
  });
});

describe('GET /api/admin/transactions', () => {
  test('lista lançamentos de todos com paginação', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ count: '3' }] })
      .mockResolvedValueOnce({ rows: [{ id: 1 }, { id: 2 }] });

    const res = await request(app).get('/api/admin/transactions?page=1&limit=2').set(admin);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    expect(res.body.data).toHaveLength(2);
  });

  test('limit acima de 100 devolve 400', async () => {
    const res = await request(app).get('/api/admin/transactions?limit=500').set(admin);
    expect(res.status).toBe(400);
  });

  test('usuário comum recebe 403', async () => {
    const res = await request(app).get('/api/admin/transactions').set(user);
    expect(res.status).toBe(403);
  });
});
