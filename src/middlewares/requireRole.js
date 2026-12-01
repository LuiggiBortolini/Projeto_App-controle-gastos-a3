// Uso: router.use(requireRole('admin'))  ou  requireRole('admin', 'user')
// Deve rodar DEPOIS do middleware authenticate (precisa de req.user.role).
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acesso negado: perfil sem permissão' });
    }
    next();
  };
}

module.exports = requireRole;
