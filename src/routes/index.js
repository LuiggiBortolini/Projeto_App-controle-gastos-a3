const router = require('express').Router();
const authenticate = require('../middlewares/auth');

// Pública
router.get('/health', (req, res) => res.json({ status: 'ok' }));

// Protegidas (exigem JWT do Firebase)
router.get('/me', authenticate, (req, res) => res.json(req.user));
router.use('/categories', authenticate, require('./categories'));
router.use('/transactions', authenticate, require('./transactions'));
router.use('/reports', authenticate, require('./reports'));

module.exports = router;
