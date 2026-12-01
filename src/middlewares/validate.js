// Valida req.body / req.query / req.params com um schema do zod.
// Uso: router.post('/', validate(schema), controller)
//      router.get('/', validate(schema, 'query'), controller)
module.exports = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    return res.status(400).json({
      error: 'Dados inválidos',
      details: result.error.issues.map((i) => ({
        campo: i.path.join('.') || source,
        mensagem: i.message,
      })),
    });
  }

  // body e query passam a conter só os campos válidos (campos extras são descartados)
  if (source !== 'params') req[source] = result.data;
  next();
};
