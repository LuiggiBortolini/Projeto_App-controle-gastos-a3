const router = require('express').Router();
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');

// Públicas
router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', require('./auth'));

// Protegidas (exigem JWT do Firebase)
router.get('/me', authenticate, (req, res) => res.json(req.user));
router.use('/categories', authenticate, require('./categories'));
router.use('/transactions', authenticate, require('./transactions'));
router.use('/reports', authenticate, require('./reports'));

// Somente perfil admin
router.use('/admin', authenticate, requireRole('admin'), require('./admin'));

module.exports = router;
