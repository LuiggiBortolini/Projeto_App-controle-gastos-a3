// Segurança da API (Membro A, etapa 4): helmet, CORS configurável e rate limit.
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

// Cabeçalhos de segurança. Removemos só o "upgrade-insecure-requests" para o
// Swagger (/api/docs) continuar funcionando em http://localhost.
function helmetMiddleware() {
  return helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'upgrade-insecure-requests': null,
      },
    },
  });
}

// CORS: sem CORS_ORIGIN aceita qualquer origem (bom para desenvolvimento).
// Com CORS_ORIGIN="http://localhost:5173,https://meusite.com" só essas origens passam.
function corsMiddleware() {
  const raw = process.env.CORS_ORIGIN;
  if (!raw) return cors();

  const allowed = raw.split(',').map((s) => s.trim()).filter(Boolean);
  return cors({
    origin: allowed,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
}

// Limite de requisições por IP. Nos testes automáticos (NODE_ENV=test) fica desligado,
// a não ser que skipInTest seja false.
function createLimiter({ windowMs, max, message, skipInTest = true }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
    skip: () => skipInTest && process.env.NODE_ENV === 'test',
  });
}

// Geral: 100 requisições por minuto por IP (ajustável pelo .env)
const generalLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  message: 'Muitas requisições. Tente novamente em instantes.',
});

// Cadastro: 10 tentativas a cada 15 minutos por IP (evita criação em massa de contas)
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  message: 'Muitas tentativas de cadastro. Tente novamente mais tarde.',
});

module.exports = { helmetMiddleware, corsMiddleware, createLimiter, generalLimiter, authLimiter };
