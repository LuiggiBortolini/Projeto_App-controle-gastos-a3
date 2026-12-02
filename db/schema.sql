-- Categorias de cada usuário (ex.: Alimentação, Salário)
CREATE TABLE IF NOT EXISTS categories (
  id         SERIAL PRIMARY KEY,
  user_uid   TEXT        NOT NULL,                       -- uid do Firebase (dono)
  name       VARCHAR(60) NOT NULL,
  type       VARCHAR(7)  NOT NULL CHECK (type IN ('income','expense')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_uid, name)
);

-- Lançamentos (receitas e despesas); o tipo vem da categoria
CREATE TABLE IF NOT EXISTS transactions (
  id          SERIAL PRIMARY KEY,
  user_uid    TEXT          NOT NULL,
  category_id INTEGER       NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  description VARCHAR(120)  NOT NULL,
  amount      NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  date        DATE          NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_uid, date);
CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(user_uid);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);  -- checagem de exclusão de categoria e joins
