# Controle de Gastos – Backend REST

API REST para controle de gastos pessoais. Cada usuário cadastra **categorias** (Alimentação, Salário...) e **lançamentos** (receitas e despesas), e consulta **relatórios** mensais. Existe também um perfil **admin** para gerir usuários e ver os lançamentos de todos.

## Requisitos do trabalho e onde estão atendidos

| Requisito | Como foi atendido |
|-----------|-------------------|
| Autenticação externa | Firebase Authentication (e-mail/senha) |
| Uso de JWT | O ID Token do Firebase é um JWT, validado em `src/middlewares/auth.js` com o Firebase Admin SDK |
| Framework Express | Express 4, organizado em rotas, controllers, repositories e middlewares |
| SGBD externo em container | PostgreSQL 16 via `docker-compose.yml` |
| Rotas REST para CRUD | `/api/categories` e `/api/transactions` (GET, POST, PUT, DELETE) |

## Tecnologias
Node.js 20+, Express, Firebase Admin SDK, PostgreSQL (pg), zod (validação), swagger-ui-express (documentação), helmet e express-rate-limit (segurança), Jest e Supertest (testes).

## Como rodar
1. `npm install`
2. Firebase Console: criar o projeto, ativar **Authentication → E-mail/senha** e, em Configurações do projeto → Contas de serviço, **Gerar nova chave privada**. Salvar como `serviceAccountKey.json` na raiz (nome exato, uma extensão só). Neste trabalho a chave fica no repositório por decisão do grupo; em um projeto real ela ficaria fora do Git.
3. `cp .env.example .env` (no CMD: `copy .env.example .env`)
4. Abrir o Docker Desktop e rodar `docker compose up -d`
5. `npm run dev`
6. Conferir: http://localhost:3000/api/health e http://localhost:3000/api/health/db

Se o `db/schema.sql` mudar: `docker compose down -v && docker compose up -d` (apaga os dados e recria). Para só aplicar os índices novos sem apagar nada (PowerShell):
`Get-Content db/migrations/002-indices.sql | docker compose exec -T db psql -U app -d trabalho`

## Variáveis de ambiente (`.env`)
| Variável | Para que serve |
|----------|----------------|
| `PORT` | Porta da API (padrão 3000) |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | Caminho da chave de serviço do Firebase |
| `DATABASE_URL` | String de conexão do PostgreSQL |
| `DB_SSL` | `true` para bancos em nuvem que exigem SSL |
| `CORS_ORIGIN` | Origens permitidas, separadas por vírgula. Vazio = qualquer origem (só desenvolvimento) |
| `RATE_LIMIT_MAX` | Requisições por minuto por IP (padrão 100) |
| `AUTH_RATE_LIMIT_MAX` | Tentativas de cadastro por 15 min por IP (padrão 10) |

## Como obter o token (JWT) para testar
`POST https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=SUA_WEB_API_KEY`

```json
{ "email": "teste@email.com", "password": "123456", "returnSecureToken": true }
```

Use o `idToken` da resposta: `Authorization: Bearer <idToken>`. Vale por 1 hora. No Swagger (`/api/docs`), cole o token no botão **Authorize** sem a palavra Bearer.

## Rotas
| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| GET | /api/health | público | Status da API |
| GET | /api/health/db | público | Status da API e do banco (503 se o banco cair) |
| POST | /api/auth/register | público | Cadastra usuário no Firebase com perfil `user` |
| GET | /api/me | logado | Dados do usuário do token (uid, e-mail, perfil) |
| GET, POST | /api/categories | logado | Listar (`?type=income\|expense`) / criar |
| GET, PUT, DELETE | /api/categories/:id | logado | Buscar / editar / excluir |
| GET, POST | /api/transactions | logado | Listar (`?month=&category_id=&page=&limit=`) / criar |
| GET, PUT, DELETE | /api/transactions/:id | logado | Buscar / editar / excluir |
| GET | /api/reports/summary | logado | Receitas, despesas, saldo e total por categoria (`?month=YYYY-MM`) |
| GET | /api/reports/compare | logado | Compara dois meses (`?month=&with=`) |
| GET | /api/admin/ping | admin | Confirma o acesso de administrador |
| GET | /api/admin/users | admin | Lista usuários do Firebase com o perfil de cada um |
| PUT | /api/admin/users/:uid/role | admin | Troca o perfil (`admin` ou `user`) |
| GET | /api/admin/transactions | admin | Lançamentos de todos (paginado, filtros `user_uid` e `month`) |

Documentação interativa com todos os campos e respostas: **http://localhost:3000/api/docs**

### Exemplos de corpo
Categoria: `{ "name": "Alimentação", "type": "expense" }`
Lançamento: `{ "category_id": 1, "description": "Mercado", "amount": 152.90, "date": "2026-11-20" }`

### Formato de erro (padrão em toda a API)
```json
{ "error": "Dados inválidos", "details": [{ "campo": "amount", "mensagem": "..." }] }
```

| Código | Quando |
|--------|--------|
| 400 | Dados inválidos (validação com zod) ou JSON malformado |
| 401 | Token ausente, inválido ou expirado |
| 403 | Perfil sem permissão (usuário comum em rota de admin) |
| 404 | Recurso não encontrado (ou de outro usuário) |
| 409 | Duplicado (nome de categoria) ou em uso (categoria com lançamentos) |
| 413 | Corpo da requisição maior que 100 kb |
| 429 | Limite de requisições excedido |
| 503 | Banco indisponível (`/api/health/db`) |

## Perfis de acesso
- **user** (padrão): vê e altera apenas os próprios dados. Todas as queries filtram por `user_uid`.
- **admin**: acessa `/api/admin/*`. O perfil é um *custom claim* (`role`) dentro do JWT do Firebase.
- Para promover alguém: `node scripts/set-role.js email@exemplo.com admin`. A pessoa precisa gerar um **novo token** depois.

## Regras de negócio
- `amount` deve ser maior que 0.
- Nome de categoria é único por usuário.
- Categoria com lançamentos não pode ser excluída.
- O lançamento só aceita categoria do próprio usuário.
- Admin não pode alterar o próprio perfil.

## Segurança
- Autenticação por JWT do Firebase em todas as rotas, exceto health e cadastro.
- `helmet`: cabeçalhos de segurança (nosniff, CSP, entre outros) e `x-powered-by` removido.
- CORS configurável por `CORS_ORIGIN`.
- Rate limit: 100 requisições por minuto por IP e 10 cadastros por 15 minutos por IP.
- Corpo das requisições limitado a 100 kb.
- Queries parametrizadas (`$1`, `$2`...), sem concatenar dados do usuário no SQL.
- `.env` fora do Git. A chave do Firebase está no repositório por decisão do grupo (trabalho acadêmico); em produção ela ficaria fora do Git e seria revogada se vazasse.

## Banco de dados
Duas tabelas, ligadas por chave estrangeira (`transactions.category_id → categories.id`, `ON DELETE RESTRICT`):

- `categories (id, user_uid, name, type, created_at)` com `UNIQUE (user_uid, name)` e `type` restrito a `income` ou `expense`.
- `transactions (id, user_uid, category_id, description, amount, date, created_at)` com `amount > 0`.

Índices: `(user_uid, date)` para listagens e relatórios, `category_id` para a checagem de exclusão e os joins, e `user_uid` em categorias. Os filtros por mês usam intervalo de datas (`date >= início AND date < início do mês seguinte`), o que permite ao banco usar o índice.

## Testes
```
npm test
```
Os testes usam Firebase e banco simulados (mocks), então não precisam de internet, Docker nem chave. Cobrem autenticação, perfis, CRUD, validação, relatórios, segurança (helmet, CORS, rate limit) e tratamento de erros.

## Estrutura
```
src/
  app.js                 configuração do Express
  server.js              inicialização e encerramento limpo
  config/                firebase.js, db.js
  middlewares/           auth, requireRole, validate, security, errorHandler
  routes/                index, auth, categories, transactions, reports, admin
  controllers/           regras de cada recurso
  repositories/          acesso ao banco (SQL)
  validators/            esquemas zod
  utils/month.js         intervalo de datas de um mês
  docs/openapi.js        especificação do Swagger
db/                      schema.sql e migrations/
scripts/set-role.js      promove usuário a admin
tests/                   Jest + Supertest
```

## Divisão do trabalho
| Membro | Responsabilidade |
|--------|------------------|
| A | Autenticação, perfis de acesso e segurança (`config/firebase.js`, `auth.js`, `requireRole.js`, `security.js`, `routes/auth.js`, `routes/admin.js`) |
| B | Banco, CRUD e relatórios (`db/`, `repositories/`, `controllers/`, `routes/reports.js`, `utils/month.js`) |
| C | Qualidade e documentação (`errorHandler.js`, `validators/`, testes, Swagger, README e apresentação) |
