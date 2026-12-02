const { monthRange } = require('../src/utils/month');

describe('monthRange', () => {
  test('mês comum', () => {
    expect(monthRange('2026-11')).toEqual({ start: '2026-11-01', end: '2026-12-01' });
  });

  test('dezembro vira janeiro do ano seguinte', () => {
    expect(monthRange('2026-12')).toEqual({ start: '2026-12-01', end: '2027-01-01' });
  });

  test('janeiro', () => {
    expect(monthRange('2026-01')).toEqual({ start: '2026-01-01', end: '2026-02-01' });
  });
});
