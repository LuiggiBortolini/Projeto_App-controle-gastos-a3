const { z } = require('zod');

const idParam = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'id deve ser um número inteiro positivo' })
    .int('id deve ser um número inteiro positivo')
    .positive('id deve ser um número inteiro positivo'),
});

module.exports = { idParam };
