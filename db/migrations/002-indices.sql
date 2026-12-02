-- Para bancos criados antes da etapa 4 (não apaga dados).
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
