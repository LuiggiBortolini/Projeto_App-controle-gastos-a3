const router = require('express').Router();

// Rota de teste do perfil admin (a proteção é aplicada em routes/index.js).
// Na etapa 3 o Membro A adiciona aqui as rotas de admin de verdade.
router.get('/ping', (req, res) => {
  res.json({ message: 'Acesso de administrador confirmado', user: req.user });
});

module.exports = router;
