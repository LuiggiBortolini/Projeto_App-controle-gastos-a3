const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const db = require('../config/db');

// Públicas
router.get('/health', (req, res) => res.json({ status: 'ok' }));

// Verifica também a conexão com o PostgreSQL (503 se o banco estiver fora)
router.get('/health/db', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'ok' });
  } catch (e) {
    res.status(503).json({ status: 'error', database: 'indisponível' });
  }
});

router.use('/auth', require('./auth'));

// Protegidas (exigem JWT do Firebase)
router.get('/me', authenticate, (req, res) => res.json(req.user));
router.use('/categories', authenticate, require('./categories'));
router.use('/transactions', authenticate, require('./transactions'));
router.use('/reports', authenticate, require('./reports'));

// Somente perfil admin
router.use('/admin', authenticate, requireRole('admin'), require('./admin'));

module.exports = router;
