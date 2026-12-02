require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => console.log(`API rodando em http://localhost:${PORT}/api`));

// Encerramento limpo (Ctrl+C ou docker stop): para de aceitar requisições e fecha o pool do banco
function shutdown(signal) {
  console.log(`${signal} recebido, encerrando...`);
  server.close(async () => {
    try { await db.end(); } catch (e) { /* ignora */ }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
