// Firebase falso para os testes automáticos (nenhuma chamada real é feita).
// Tokens aceitos: 'token-admin' (role admin) e 'token-user' (sem role = user).

const authMock = {
  verifyIdToken: jest.fn(async (token) => {
    if (token === 'token-admin') return { uid: 'admin-uid', email: 'admin@teste.com', role: 'admin' };
    if (token === 'token-user') return { uid: 'user-uid', email: 'user@teste.com' };
    throw new Error('token inválido');
  }),
  listUsers: jest.fn(),
  setCustomUserClaims: jest.fn(async () => {}),
  createUser: jest.fn(),
};

module.exports = { auth: () => authMock, __authMock: authMock };
