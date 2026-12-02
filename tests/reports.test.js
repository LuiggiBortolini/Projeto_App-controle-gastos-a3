const request = require('supertest');

jest.mock('../src/config/firebase', () => require('./mocks/firebase'));
jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const db = require('../src/config/db');
const app = require('../src/app');

const auth = { Authorization: 'Bearer token-user' };

beforeEach(() => db.query.mockReset());

describe('Relatórios', () => {
  test('summary calcula receitas, despesas e saldo', async () => {
    db.query.mockResolvedValueOnce({
      rows: [
        { category: 'Salário', type: 'income', total: '3000.00' },
        { category: 'Mercado', type: 'expense', total: '152.90' },
      ],
    });

    const res = await request(app).get('/api/reports/summary?month=2026-11').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.income).toBe(3000);
    expect(res.body.expense).toBeCloseTo(152.9);
    expect(res.body.balance).toBeCloseTo(2847.1);
    expect(res.body.byCategory).toHaveLength(2);
  });

  test('summary com mês inválido devolve 400', async () => {
    const res = await request(app).get('/api/reports/summary?month=2026-13').set(auth);
    expect(res.status).toBe(400);
  });

  test('compare calcula diferença e variação percentual das despesas', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ category: 'Mercado', type: 'expense', total: '200.00' }] }) // mês atual
      .mockResolvedValueOnce({ rows: [{ category: 'Mercado', type: 'expense', total: '100.00' }] }); // mês anterior

    const res = await request(app).get('/api/reports/compare?month=2026-11').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.with).toBe('2026-10'); // padrão: mês anterior
    expect(res.body.difference.expense).toBe(100);
    expect(res.body.expenseChangePercent).toBe(100);
  });

  test('compare sem despesas no mês de comparação devolve percentual null', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ category: 'Mercado', type: 'expense', total: '50.00' }] })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get('/api/reports/compare?month=2026-11&with=2026-09').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.expenseChangePercent).toBeNull();
  });

  test('compare com mês inválido devolve 400', async () => {
    const res = await request(app).get('/api/reports/compare?with=abc').set(auth);
    expect(res.status).toBe(400);
  });
});
