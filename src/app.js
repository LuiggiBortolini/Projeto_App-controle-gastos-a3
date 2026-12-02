const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const openapi = require('./docs/openapi');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

// Documentação interativa: http://127.0.0.1:3000/api/docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Controle de Gastos' }));

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
