const { z } = require('zod');

const register = z.object({
  email: z
    .string({ required_error: 'email é obrigatório', invalid_type_error: 'email deve ser texto' })
    .trim()
    .toLowerCase()
    .email('email inválido'),
  password: z
    .string({ required_error: 'password é obrigatório', invalid_type_error: 'password deve ser texto' })
    .min(6, 'password deve ter pelo menos 6 caracteres')
    .max(72, 'password deve ter até 72 caracteres'),
  name: z.string().trim().min(1, 'name não pode ser vazio').max(80, 'name deve ter até 80 caracteres').optional(),
});

module.exports = { register };
