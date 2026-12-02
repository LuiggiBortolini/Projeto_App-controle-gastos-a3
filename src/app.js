const express = require('express');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const openapi = require('./docs/openapi');
const { helmetMiddleware, corsMiddleware, generalLimiter, authLimiter } = require('./middlewares/security');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.disable('x-powered-by');
app.use(helmetMiddleware());
app.use(corsMiddleware());
app.use(express.json({ limit: '100kb' }));

// Documentação interativa: http://127.0.0.1:3000/api/docs (fora do rate limit)
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Controle de Gastos' }));

app.use('/api/auth', authLimiter);
app.use('/api', generalLimiter, routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
