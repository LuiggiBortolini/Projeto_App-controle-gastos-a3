const router = require('express').Router();
const admin = require('../config/firebase');
const validate = require('../middlewares/validate');
const v = require('../validators/auth.validator');

// POST /api/auth/register  (pública)
// Cria o usuário no Firebase com perfil "user".
router.post('/register', validate(v.register), async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    const data = { email, password };
    if (name) data.displayName = name;

    const user = await admin.auth().createUser(data);
    await admin.auth().setCustomUserClaims(user.uid, { role: 'user' });

    res.status(201).json({ uid: user.uid, email: user.email, role: 'user' });
  } catch (e) {
    if (e.code === 'auth/email-already-exists') {
      return res.status(409).json({ error: 'E-mail já cadastrado' });
    }
    if (e.code === 'auth/invalid-email' || e.code === 'auth/invalid-password') {
      return res.status(400).json({ error: 'E-mail ou senha inválidos' });
    }
    next(e);
  }
});

module.exports = router;
