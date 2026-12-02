const router = require('express').Router();
const admin = require('../config/firebase');
const db = require('../config/db');
const { monthRange } = require('../utils/month');
const validate = require('../middlewares/validate');
const v = require('../validators/admin.validator');

// A proteção (authenticate + requireRole('admin')) é aplicada em routes/index.js

router.get('/ping', (req, res) => {
  res.json({ message: 'Acesso de administrador confirmado', user: req.user });
});

// GET /api/admin/users?limit=20&pageToken=...  → usuários do Firebase com o perfil de cada um
router.get('/users', validate(v.usersQuery, 'query'), async (req, res, next) => {
  try {
    const { limit, pageToken } = req.query;
    const result = await admin.auth().listUsers(limit, pageToken);

    res.json({
      users: result.users.map((u) => ({
        uid: u.uid,
        email: u.email,
        role: (u.customClaims && u.customClaims.role) || 'user',
        disabled: u.disabled,
        createdAt: u.metadata.creationTime,
      })),
      nextPageToken: result.pageToken || null,
    });
  } catch (e) { next(e); }
});

// PUT /api/admin/users/:uid/role  body: { "role": "admin" | "user" }
router.put('/users/:uid/role', validate(v.uidParam, 'params'), validate(v.roleBody), async (req, res, next) => {
  try {
    const { uid } = req.params;
    const { role } = req.body;

    if (uid === req.user.uid) {
      return res.status(400).json({ error: 'Você não pode alterar o seu próprio perfil' });
    }

    await admin.auth().setCustomUserClaims(uid, { role });
    res.json({
      uid,
      role,
      message: 'Perfil atualizado. O usuário precisa fazer login de novo para o novo perfil valer.',
    });
  } catch (e) {
    if (e.code === 'auth/user-not-found') {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    next(e);
  }
});

// GET /api/admin/transactions?page=1&limit=20&user_uid=...&month=2026-11
// Lançamentos de TODOS os usuários (paginado).
router.get('/transactions', validate(v.transactionsQuery, 'query'), async (req, res, next) => {
  try {
    const { page, limit, user_uid, month } = req.query;

    const params = [];
    let where = 'WHERE 1=1';
    if (user_uid) { params.push(user_uid); where += ` AND t.user_uid=$${params.length}`; }
    if (month) {
      const { start, end } = monthRange(month);
      params.push(start, end);
      where += ` AND t.date >= $${params.length - 1} AND t.date < $${params.length}`;
    }

    const countResult = await db.query(`SELECT COUNT(*) FROM transactions t ${where}`, params);
    const total = Number(countResult.rows[0].count);

    const offset = (page - 1) * limit;
    const { rows } = await db.query(
      `SELECT t.id, t.user_uid, t.description, t.amount, t.date,
              c.name AS category_name, c.type
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
        ${where}
        ORDER BY t.date DESC, t.id DESC
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    res.json({ data: rows, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});

module.exports = router;
