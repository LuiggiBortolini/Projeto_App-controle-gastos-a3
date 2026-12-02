# Controle de Gastos – API REST

API de backend para **controle de gastos pessoais**. Cada usuário cadastra suas **categorias** (Alimentação, Transporte, Salário...) e seus **lançamentos** (receitas e despesas), e consulta **relatórios mensais** com saldo e comparativo entre meses. Um perfil **admin** gerencia usuários e enxerga os lançamentos de todos.

Projeto acadêmico (Trabalho A3) de desenvolvimento de backend com Express, autenticação externa pelo Firebase e banco PostgreSQL em container.

## Requisitos do trabalho

| Requisito | Como foi atendido |
|-----------|-------------------|
| Autenticação externa | Firebase Authentication (e-mail e senha) |
| Uso de JWT | O ID Token do Firebase é um JWT, validado em `src/middlewares/auth.js` com o Firebase Admin SDK |
| Framework Express | Express 4, organizado em rotas, controllers, repositories e middlewares |
| SGBD externo em container | PostgreSQL 16 via Docker Compose |
| Rotas REST para CRUD | `/api/categories` e `/api/transactions` (GET, POST, PUT e DELETE) |

## Funcionalidades

- Cadastro e login de usuários (Firebase) e consulta dos dados do token em `/api/me`
- CRUD de categorias (receita ou despesa) e de lançamentos, com filtros por mês e categoria e paginação
- Relatório mensal: total de receitas, despesas, saldo e total por categoria
- Comparativo entre dois meses, com variação percentual das despesas
- Perfis de acesso: `user` vê só os próprios dados; `admin` lista usuários, troca perfis e vê os lançamentos de todos
- Validação de entrada com zod e respostas de erro padronizadas
- Documentação interativa com Swagger em `/api/docs`
- Segurança: helmet, CORS configurável, rate limit, limite de tamanho do corpo e queries parametrizadas
- Testes automáticos com Jest e Supertest

## Tecnologias

Node.js 20+, Express, Firebase Admin SDK, PostgreSQL (`pg`), Docker Compose, zod, swagger-ui-express, helmet, express-rate-limit, Jest e Supertest.

## Arquitetura

```mermaid
flowchart LR
    C[Cliente<br/>Thunder Client / Swagger] -->|Bearer idToken| A[API Express]
    A -->|verifyIdToken| F[Firebase Auth]
    A -->|SQL parametrizado| P[(PostgreSQL<br/>container Docker)]
```

Fluxo de uma requisição protegida: o cliente faz login no Firebase e recebe um **idToken (JWT)**. A cada chamada ele envia o token no cabeçalho `Authorization`. O middleware valida a assinatura e a validade, injeta `uid`, `email` e `role` em `req.user`, e todas as consultas ao banco filtram pelo `uid`, de modo que ninguém acessa dados de outro usuário.

## Banco de dados

```mermaid
erDiagram
    categories ||--o{ transactions : "tem"
    categories {
        int id PK
        text user_uid
        varchar name
        varchar type "income ou expense"
        timestamptz created_at
    }
    transactions {
        int id PK
        text user_uid
        int category_id FK
        varchar description
        numeric amount "maior que 0"
        date date
        timestamptz created_at
    }
```

- `categories` tem nome único por usuário (`UNIQUE (user_uid, name)`).
- `transactions` referencia `categories` com `ON DELETE RESTRICT`: não dá para excluir uma categoria que tenha lançamentos.
- Índices em `(user_uid, date)`, `category_id` e `user_uid` (categorias). Os filtros por mês usam intervalo de datas para o banco aproveitar o índice.

## Como rodar

Pré-requisitos: [Node.js](https://nodejs.org) 20 ou mais novo, [Docker Desktop](https://www.docker.com) e um projeto no [Firebase Console](https://console.firebase.google.com).

1. Instale as dependências:
   ```bash
   npm install
   ```
2. No Firebase Console, ative **Authentication → E-mail/senha** e, em Configurações do projeto → Contas de serviço, clique em **Gerar nova chave privada**. Salve o arquivo como `serviceAccountKey.json` na raiz do projeto.
3. Crie o arquivo de ambiente:
   ```bash
   cp .env.example .env
   ```
   No CMD do Windows: `copy .env.example .env`.
4. Suba o banco (com o Docker Desktop aberto):
   ```bash
   docker compose up -d
   ```
5. Inicie a API:
   ```bash
   npm run dev
   ```
6. Confira em http://localhost:3000/api/health e http://localhost:3000/api/health/db. A documentação fica em http://localhost:3000/api/docs.

Se o `db/schema.sql` mudar, recrie o banco com `docker compose down -v && docker compose up -d` (apaga os dados).

### Variáveis de ambiente (`.env`)

| Variável | Para que serve |
|----------|----------------|
| `PORT` | Porta da API (padrão 3000) |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | Caminho da chave de serviço do Firebase |
| `DATABASE_URL` | String de conexão do PostgreSQL |
| `DB_SSL` | `true` para bancos em nuvem que exigem SSL |
| `CORS_ORIGIN` | Origens permitidas, separadas por vírgula. Vazio libera qualquer origem (só para desenvolvimento) |
| `RATE_LIMIT_MAX` | Requisições por minuto por IP (padrão 100) |
| `AUTH_RATE_LIMIT_MAX` | Tentativas de cadastro por 15 minutos por IP (padrão 10) |

## Como usar a API

### 1. Obter o token (JWT)

Crie um usuário no Firebase (ou use `POST /api/auth/register`) e faça login pela REST API do Firebase, usando a **Chave de API da Web** do projeto:

```http
POST https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=SUA_WEB_API_KEY
Content-Type: application/json

{ "email": "teste@email.com", "password": "123456", "returnSecureToken": true }
```

Copie o `idToken` da resposta. Ele vale 1 hora.

### 2. Chamar a API

```http
POST /api/categories
Authorization: Bearer <idToken>
Content-Type: application/json

{ "name": "Alimentação", "type": "expense" }
```

```http
POST /api/transactions
Authorization: Bearer <idToken>
Content-Type: application/json

{ "category_id": 1, "description": "Mercado", "amount": 152.90, "date": "2026-11-20" }
```

```http
GET /api/reports/summary?month=2026-11
Authorization: Bearer <idToken>
```

Resposta (exemplo):

```json
{
  "month": "2026-11",
  "income": 3000,
  "expense": 152.9,
  "balance": 2847.1,
  "byCategory": [
    { "category": "Salário", "type": "income", "total": 3000 },
    { "category": "Alimentação", "type": "expense", "total": 152.9 }
  ]
}
```

No Swagger (`/api/docs`), use o botão **Authorize** e cole o `idToken` sem a palavra Bearer.

## Rotas

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| GET | `/api/health` | público | Status da API |
| GET | `/api/health/db` | público | Status da API e do banco (503 se o banco cair) |
| POST | `/api/auth/register` | público | Cadastra usuário no Firebase com perfil `user` |
| GET | `/api/me` | logado | Dados do usuário do token (uid, e-mail, perfil) |
| GET, POST | `/api/categories` | logado | Listar (`?type=income\|expense`) e criar |
| GET, PUT, DELETE | `/api/categories/:id` | logado | Buscar, editar e excluir |
| GET, POST | `/api/transactions` | logado | Listar (`?month=&category_id=&page=&limit=`) e criar |
| GET, PUT, DELETE | `/api/transactions/:id` | logado | Buscar, editar e excluir |
| GET | `/api/reports/summary` | logado | Receitas, despesas, saldo e total por categoria (`?month=YYYY-MM`) |
| GET | `/api/reports/compare` | logado | Compara dois meses (`?month=&with=`) |
| GET | `/api/admin/ping` | admin | Confirma o acesso de administrador |
| GET | `/api/admin/users` | admin | Lista usuários do Firebase com o perfil de cada um |
| PUT | `/api/admin/users/:uid/role` | admin | Troca o perfil (`admin` ou `user`) |
| GET | `/api/admin/transactions` | admin | Lançamentos de todos (paginado, filtros `user_uid` e `month`) |

### Formato de erro

```json
{ "error": "Dados inválidos", "details": [{ "campo": "amount", "mensagem": "..." }] }
```

| Código | Quando |
|--------|--------|
| 400 | Dados inválidos ou JSON malformado |
| 401 | Token ausente, inválido ou expirado |
| 403 | Perfil sem permissão (usuário comum em rota de admin) |
| 404 | Recurso não encontrado (ou de outro usuário) |
| 409 | Duplicado (nome de categoria) ou em uso (categoria com lançamentos) |
| 413 | Corpo da requisição maior que 100 kb |
| 429 | Limite de requisições excedido |
| 503 | Banco indisponível (`/api/health/db`) |

## Regras de negócio

- `amount` deve ser maior que 0.
- Nome de categoria é único por usuário.
- Categoria com lançamentos não pode ser excluída.
- O lançamento só aceita categoria do próprio usuário.
- O admin não pode alterar o próprio perfil.

## Perfis de acesso

O perfil é um *custom claim* (`role`) gravado no usuário do Firebase e embutido no JWT. O padrão é `user`. Para promover alguém a admin:

```bash
node scripts/set-role.js email@exemplo.com admin
```

A pessoa precisa gerar um **novo token** depois disso para o perfil valer.

## Segurança

- JWT do Firebase em todas as rotas, exceto health e cadastro.
- `helmet` para cabeçalhos de segurança, e `x-powered-by` removido.
- CORS configurável por `CORS_ORIGIN`.
- Rate limit de 100 requisições por minuto e 10 cadastros por 15 minutos, por IP.
- Corpo das requisições limitado a 100 kb.
- Queries parametrizadas (`$1`, `$2`...), sem concatenar dados do usuário no SQL.

> **Observação:** por decisão do grupo, a chave do Firebase (`serviceAccountKey.json`) está versionada neste repositório, por ser um trabalho acadêmico. Em um projeto real ela ficaria fora do Git e seria revogada em caso de vazamento.

## Testes

```bash
npm test
```

Os testes usam Firebase e banco simulados, então não precisam de internet, Docker nem chave. Cobrem autenticação, perfis de acesso, CRUD, validação, relatórios, segurança (helmet, CORS e rate limit) e tratamento de erros.

## Estrutura do projeto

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
tests/                   Jest e Supertest
```

## Autor

Desenvolvido por Luiggi Bortolini.
