const { z } = require('zod');

const name = z
  .string({ required_error: 'name é obrigatório', invalid_type_error: 'name deve ser texto' })
  .trim()
  .min(1, 'name não pode ser vazio')
  .max(60, 'name deve ter até 60 caracteres');

const type = z.enum(['income', 'expense'], {
  errorMap: () => ({ message: "type deve ser 'income' ou 'expense'" }),
});

const create = z.object({ name, type });

const update = z
  .object({ name, type })
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: 'Envie ao menos um campo para atualizar' });

const listQuery = z.object({ type: type.optional() });

module.exports = { create, update, listQuery };
