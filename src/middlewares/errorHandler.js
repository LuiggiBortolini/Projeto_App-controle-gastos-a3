// Formato padrão de erro da API: { "error": "mensagem", "details": [...] (opcional) }

function notFound(req, res) {
  res.status(404).json({ error: 'Rota não encontrada' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON malformado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição' });
  }

  // Erros comuns do PostgreSQL
  if (err.code === '23505') return res.status(409).json({ error: 'Registro duplicado' });
  if (err.code === '23503') return res.status(409).json({ error: 'Registro em uso por outros dados' });
  if (['22P02', '22007', '22008'].includes(err.code)) {
    return res.status(400).json({ error: 'Valor com formato inválido' });
  }

  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: status >= 500 ? 'Erro interno do servidor' : err.message,
  });
}

module.exports = { notFound, errorHandler };
