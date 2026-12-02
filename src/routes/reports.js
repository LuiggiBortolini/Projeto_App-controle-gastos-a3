const router = require('express').Router();
const db = require('../config/db');
const { monthRange } = require('../utils/month');
const validate = require('../middlewares/validate');
const v = require('../validators/reports.validator');

const round = (n) => Math.round(n * 100) / 100;
const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const currentMonth = () => fmt(new Date());
const previousMonth = (month) => {
  const [y, m] = month.split('-').map(Number);
  return fmt(new Date(y, m - 2, 1));
};

// Totais de um mês para um usuário
async function summarize(uid, month) {
  const { start, end } = monthRange(month);
  const { rows } = await db.query(
    `SELECT c.name AS category, c.type, SUM(t.amount) AS total
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
      WHERE t.user_uid=$1 AND t.date >= $2 AND t.date < $3
      GROUP BY c.name, c.type
      ORDER BY total DESC`,
    [uid, start, end]
  );

  const byCategory = rows.map((r) => ({ category: r.category, type: r.type, total: Number(r.total) }));
  const sum = (type) => byCategory.filter((r) => r.type === type).reduce((a, r) => a + r.total, 0);
  const income = round(sum('income'));
  const expense = round(sum('expense'));

  return { month, income, expense, balance: round(income - expense), byCategory };
}

// GET /api/reports/summary?month=YYYY-MM  (padrão: mês atual)
router.get('/summary', validate(v.summaryQuery, 'query'), async (req, res, next) => {
  try {
    const month = req.query.month || currentMonth();
    res.json(await summarize(req.user.uid, month));
  } catch (e) { next(e); }
});

// GET /api/reports/compare?month=YYYY-MM&with=YYYY-MM
// Compara dois meses (padrão: mês atual x mês anterior).
router.get('/compare', validate(v.compareQuery, 'query'), async (req, res, next) => {
  try {
    const month = req.query.month || currentMonth();
    const other = req.query.with || previousMonth(month);

    const [current, previous] = await Promise.all([
      summarize(req.user.uid, month),
      summarize(req.user.uid, other),
    ]);

    const percent = (cur, prev) => (prev === 0 ? null : round(((cur - prev) / prev) * 100));

    res.json({
      month,
      with: other,
      current,
      previous,
      difference: {
        income: round(current.income - previous.income),
        expense: round(current.expense - previous.expense),
        balance: round(current.balance - previous.balance),
      },
      // variação percentual das despesas (null quando o mês de comparação não tem despesas)
      expenseChangePercent: percent(current.expense, previous.expense),
    });
  } catch (e) { next(e); }
});

module.exports = router;
