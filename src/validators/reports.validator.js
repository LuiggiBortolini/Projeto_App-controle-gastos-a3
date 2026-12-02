const { z } = require('zod');

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'month deve estar no formato YYYY-MM');

const summaryQuery = z.object({ month: month.optional() });

// "with" = mês de comparação (padrão: o mês anterior a "month")
const compareQuery = z.object({
  month: month.optional(),
  with: month.optional(),
});

module.exports = { summaryQuery, compareQuery };
