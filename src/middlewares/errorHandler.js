function notFound(req, res) {
  res.status(404).json({ error: 'Rota não encontrada' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.code === '23505') return res.status(409).json({ error: 'Registro duplicado' });
  if (err.code === '23503') return res.status(409).json({ error: 'Registro em uso por outros dados' });
  if (err.code === '22P02') return res.status(400).json({ error: 'Valor com formato inválido' });
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Erro interno' });
}

module.exports = { notFound, errorHandler };
