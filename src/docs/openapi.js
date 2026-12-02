// Especificação OpenAPI 3 da API (exibida em /api/docs pelo Swagger UI).
// Ao criar ou mudar uma rota, atualize este arquivo.

const bearer = [{ bearerAuth: [] }];
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const jsonBody = (schema) => ({ required: true, content: { 'application/json': { schema } } });
const ok = (description, schema) => ({
  description,
  ...(schema && { content: { 'application/json': { schema } } }),
});

const e400 = ok('Dados inválidos', ref('Error'));
const e401 = ok('Token ausente, inválido ou expirado', ref('Error'));
const e403 = ok('Perfil sem permissão', ref('Error'));
const e404 = ok('Não encontrado', ref('Error'));
const e409 = ok('Conflito (duplicado ou em uso)', ref('Error'));

const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const q = (name, description, schema = { type: 'string' }) => ({ name, in: 'query', description, schema });
const pageParams = [
  q('page', 'Página (padrão 1)', { type: 'integer', minimum: 1, default: 1 }),
  q('limit', 'Itens por página (1 a 100, padrão 20)', { type: 'integer', minimum: 1, maximum: 100, default: 20 }),
];
const monthParam = (name, description) => q(name, description, { type: 'string', example: '2026-11' });

const paged = (item) => ({
  type: 'object',
  properties: {
    data: { type: 'array', items: item },
    page: { type: 'integer' },
    limit: { type: 'integer' },
    total: { type: 'integer' },
    totalPages: { type: 'integer' },
  },
});

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'API Controle de Gastos',
    version: '1.0.0',
    description:
      'API REST de controle de gastos pessoais. Autenticação pelo Firebase: use o botão Authorize e cole o idToken (JWT). Limite geral de 100 requisições por minuto por IP (resposta 429 ao exceder).',
  },
  servers: [{ url: '/api' }],
  tags: [
    { name: 'Geral' }, { name: 'Autenticação' }, { name: 'Categorias' },
    { name: 'Lançamentos' }, { name: 'Relatórios' }, { name: 'Admin' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Dados inválidos' },
          details: {
            type: 'array',
            items: { type: 'object', properties: { campo: { type: 'string' }, mensagem: { type: 'string' } } },
          },
        },
      },
      User: {
        type: 'object',
        properties: { uid: { type: 'string' }, email: { type: 'string' }, role: { type: 'string', enum: ['admin', 'user'] } },
      },
      Category: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, user_uid: { type: 'string' }, name: { type: 'string' },
          type: { type: 'string', enum: ['income', 'expense'] }, created_at: { type: 'string', format: 'date-time' },
        },
      },
      CategoryInput: {
        type: 'object',
        required: ['name', 'type'],
        properties: { name: { type: 'string', maxLength: 60, example: 'Alimentação' }, type: { type: 'string', enum: ['income', 'expense'] } },
      },
      Transaction: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, description: { type: 'string' }, amount: { type: 'string', example: '152.90' },
          date: { type: 'string', format: 'date' }, category_id: { type: 'integer' },
          category_name: { type: 'string' }, type: { type: 'string', enum: ['income', 'expense'] },
        },
      },
      TransactionInput: {
        type: 'object',
        required: ['category_id', 'description', 'amount'],
        properties: {
          category_id: { type: 'integer', example: 1 }, description: { type: 'string', maxLength: 120, example: 'Mercado' },
          amount: { type: 'number', example: 152.9 }, date: { type: 'string', format: 'date', example: '2026-11-20' },
        },
      },
      Summary: {
        type: 'object',
        properties: {
          month: { type: 'string', example: '2026-11' }, income: { type: 'number' }, expense: { type: 'number' },
          balance: { type: 'number' },
          byCategory: {
            type: 'array',
            items: { type: 'object', properties: { category: { type: 'string' }, type: { type: 'string' }, total: { type: 'number' } } },
          },
        },
      },
    },
  },
  paths: {
    '/health': { get: { tags: ['Geral'], summary: 'Status da API', responses: { 200: ok('API no ar') } } },
    '/health/db': {
      get: {
        tags: ['Geral'],
        summary: 'Status da API e da conexão com o banco',
        responses: { 200: ok('API e banco no ar'), 503: ok('Banco indisponível', ref('Error')) },
      },
    },

    '/auth/register': {
      post: {
        tags: ['Autenticação'], summary: 'Cadastrar usuário (perfil user)',
        requestBody: jsonBody({
          type: 'object', required: ['email', 'password'],
          properties: { email: { type: 'string', example: 'novo@email.com' }, password: { type: 'string', minLength: 6 }, name: { type: 'string' } },
        }),
        responses: { 201: ok('Usuário criado', ref('User')), 400: e400, 409: e409 },
      },
    },
    '/me': { get: { tags: ['Autenticação'], summary: 'Dados do usuário do token', security: bearer, responses: { 200: ok('Usuário', ref('User')), 401: e401 } } },

    '/categories': {
      get: {
        tags: ['Categorias'], summary: 'Listar categorias do usuário', security: bearer,
        parameters: [q('type', 'Filtra por tipo', { type: 'string', enum: ['income', 'expense'] })],
        responses: { 200: ok('Lista', { type: 'array', items: ref('Category') }), 400: e400, 401: e401 },
      },
      post: {
        tags: ['Categorias'], summary: 'Criar categoria', security: bearer, requestBody: jsonBody(ref('CategoryInput')),
        responses: { 201: ok('Criada', ref('Category')), 400: e400, 401: e401, 409: e409 },
      },
    },
    '/categories/{id}': {
      get: { tags: ['Categorias'], summary: 'Buscar categoria', security: bearer, parameters: [idParam], responses: { 200: ok('Categoria', ref('Category')), 400: e400, 401: e401, 404: e404 } },
      put: {
        tags: ['Categorias'], summary: 'Editar categoria (não troca o type se já tiver lançamentos)', security: bearer, parameters: [idParam],
        requestBody: jsonBody({ type: 'object', properties: { name: { type: 'string' }, type: { type: 'string', enum: ['income', 'expense'] } } }),
        responses: { 200: ok('Atualizada', ref('Category')), 400: e400, 401: e401, 404: e404, 409: e409 },
      },
      delete: { tags: ['Categorias'], summary: 'Excluir categoria (sem lançamentos)', security: bearer, parameters: [idParam], responses: { 204: ok('Excluída'), 401: e401, 404: e404, 409: e409 } },
    },

    '/transactions': {
      get: {
        tags: ['Lançamentos'], summary: 'Listar lançamentos (paginado)', security: bearer,
        parameters: [monthParam('month', 'Filtra por mês (YYYY-MM)'), q('category_id', 'Filtra por categoria', { type: 'integer' }), ...pageParams],
        responses: { 200: ok('Página de lançamentos', paged(ref('Transaction'))), 400: e400, 401: e401 },
      },
      post: {
        tags: ['Lançamentos'], summary: 'Criar lançamento', security: bearer, requestBody: jsonBody(ref('TransactionInput')),
        responses: { 201: ok('Criado', ref('Transaction')), 400: e400, 401: e401 },
      },
    },
    '/transactions/{id}': {
      get: { tags: ['Lançamentos'], summary: 'Buscar lançamento', security: bearer, parameters: [idParam], responses: { 200: ok('Lançamento', ref('Transaction')), 400: e400, 401: e401, 404: e404 } },
      put: {
        tags: ['Lançamentos'], summary: 'Editar lançamento', security: bearer, parameters: [idParam],
        requestBody: jsonBody({ type: 'object', properties: { category_id: { type: 'integer' }, description: { type: 'string' }, amount: { type: 'number' }, date: { type: 'string', format: 'date' } } }),
        responses: { 200: ok('Atualizado', ref('Transaction')), 400: e400, 401: e401, 404: e404 },
      },
      delete: { tags: ['Lançamentos'], summary: 'Excluir lançamento', security: bearer, parameters: [idParam], responses: { 204: ok('Excluído'), 401: e401, 404: e404 } },
    },

    '/reports/summary': {
      get: {
        tags: ['Relatórios'], summary: 'Resumo do mês (receitas, despesas, saldo, por categoria)', security: bearer,
        parameters: [monthParam('month', 'Mês (YYYY-MM). Padrão: mês atual')],
        responses: { 200: ok('Resumo', ref('Summary')), 400: e400, 401: e401 },
      },
    },
    '/reports/compare': {
      get: {
        tags: ['Relatórios'], summary: 'Compara dois meses', security: bearer,
        parameters: [monthParam('month', 'Mês principal (padrão: mês atual)'), monthParam('with', 'Mês de comparação (padrão: mês anterior)')],
        responses: {
          200: ok('Comparativo', {
            type: 'object',
            properties: {
              month: { type: 'string' }, with: { type: 'string' }, current: ref('Summary'), previous: ref('Summary'),
              difference: { type: 'object', properties: { income: { type: 'number' }, expense: { type: 'number' }, balance: { type: 'number' } } },
              expenseChangePercent: { type: 'number', nullable: true },
            },
          }),
          400: e400, 401: e401,
        },
      },
    },

    '/admin/ping': { get: { tags: ['Admin'], summary: 'Teste de acesso admin', security: bearer, responses: { 200: ok('OK'), 401: e401, 403: e403 } } },
    '/admin/users': {
      get: {
        tags: ['Admin'], summary: 'Listar usuários do Firebase', security: bearer,
        parameters: [q('limit', '1 a 100 (padrão 20)', { type: 'integer' }), q('pageToken', 'Token da próxima página')],
        responses: {
          200: ok('Usuários', {
            type: 'object',
            properties: { users: { type: 'array', items: ref('User') }, nextPageToken: { type: 'string', nullable: true } },
          }),
          400: e400, 401: e401, 403: e403,
        },
      },
    },
    '/admin/users/{uid}/role': {
      put: {
        tags: ['Admin'], summary: 'Alterar o perfil de um usuário', security: bearer,
        parameters: [{ name: 'uid', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: jsonBody({ type: 'object', required: ['role'], properties: { role: { type: 'string', enum: ['admin', 'user'] } } }),
        responses: { 200: ok('Perfil atualizado'), 400: e400, 401: e401, 403: e403, 404: e404 },
      },
    },
    '/admin/transactions': {
      get: {
        tags: ['Admin'], summary: 'Lançamentos de todos os usuários (paginado)', security: bearer,
        parameters: [q('user_uid', 'Filtra por usuário'), monthParam('month', 'Filtra por mês (YYYY-MM)'), ...pageParams],
        responses: { 200: ok('Página de lançamentos', paged({ type: 'object' })), 400: e400, 401: e401, 403: e403 },
      },
    },
  },
};
