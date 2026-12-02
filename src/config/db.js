const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

module.exports = pool;

// Erro em conexão ociosa do pool não deve derrubar a API
pool.on('error', (err) => console.error('Erro inesperado no pool do PostgreSQL:', err.message));
