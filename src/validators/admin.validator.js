const { z } = require('zod');

const role = z.enum(['admin', 'user'], {
  errorMap: () => ({ message: "role deve ser 'admin' ou 'user'" }),
});

const roleBody = z.object({ role });

const uidParam = z.object({
  uid: z.string().trim().min(1, 'uid inválido').max(128, 'uid inválido'),
});

const page = z.coerce
  .number({ invalid_type_error: 'page deve ser um inteiro maior que 0' })
  .int('page deve ser um inteiro maior que 0')
  .min(1, 'page deve ser um inteiro maior que 0')
  .default(1);

const limit = z.coerce
  .number({ invalid_type_error: 'limit deve ser um inteiro entre 1 e 100' })
  .int('limit deve ser um inteiro entre 1 e 100')
  .min(1, 'limit deve ser um inteiro entre 1 e 100')
  .max(100, 'limit deve ser um inteiro entre 1 e 100')
  .default(20);

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'month deve estar no formato YYYY-MM');

const usersQuery = z.object({
  limit,
  pageToken: z.string().min(1).optional(),
});

const transactionsQuery = z.object({
  page,
  limit,
  user_uid: z.string().trim().min(1).optional(),
  month: month.optional(),
});

module.exports = { roleBody, uidParam, usersQuery, transactionsQuery };
