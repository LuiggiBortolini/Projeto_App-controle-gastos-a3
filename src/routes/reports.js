const router = require('express').Router();
const db = require('../config/db');

// GET /api/reports/summary?month=YYYY-MM  (padrão: mês atual)
router.get('/summary', async (req, res, next) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ error: 'month deve estar no formato YYYY-MM' });
    }

    const { rows } = await db.query(
      `SELECT c.name AS category, c.type, SUM(t.amount) AS total
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
        WHERE t.user_uid=$1 AND to_char(t.date,'YYYY-MM')=$2
        GROUP BY c.name, c.type
        ORDER BY total DESC`,
      [req.user.uid, month]
    );

    const byCategory = rows.map((r) => ({ category: r.category, type: r.type, total: Number(r.total) }));
    const sum = (type) => byCategory.filter((r) => r.type === type).reduce((a, r) => a + r.total, 0);
    const income = sum('income');
    const expense = sum('expense');

    res.json({ month, income, expense, balance: income - expense, byCategory });
  } catch (e) { next(e); }
});

module.exports = router;
