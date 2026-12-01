const { z } = require('zod');

const category_id = z.coerce
  .number({ invalid_type_error: 'category_id deve ser um número inteiro positivo' })
  .int('category_id deve ser um número inteiro positivo')
  .positive('category_id deve ser um número inteiro positivo');

const description = z
  .string({ required_error: 'description é obrigatório', invalid_type_error: 'description deve ser texto' })
  .trim()
  .min(1, 'description não pode ser vazio')
  .max(120, 'description deve ter até 120 caracteres');

const amount = z.coerce
  .number({ invalid_type_error: 'amount deve ser um número maior que 0' })
  .positive('amount deve ser um número maior que 0');

const date = z
  .string({ invalid_type_error: 'date deve ser texto no formato YYYY-MM-DD' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date deve estar no formato YYYY-MM-DD')
  .refine((v) => !Number.isNaN(Date.parse(v)), { message: 'date é uma data inválida' });

const create = z.object({ category_id, description, amount, date: date.optional() });

const update = z
  .object({ category_id, description, amount, date })
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: 'Envie ao menos um campo para atualizar' });

const listQuery = z.object({
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'month deve estar no formato YYYY-MM')
    .optional(),
  category_id: category_id.optional(),
});

module.exports = { create, update, listQuery };
