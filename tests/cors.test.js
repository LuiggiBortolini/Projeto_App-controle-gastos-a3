// CORS_ORIGIN precisa existir ANTES de carregar o app
process.env.CORS_ORIGIN = 'http://localhost:5173';

const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const app = require('../src/app');

describe('CORS com lista de origens', () => {
  test('origem permitida recebe o cabeçalho', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  test('origem não listada não recebe o cabeçalho', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://site-malicioso.com');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
