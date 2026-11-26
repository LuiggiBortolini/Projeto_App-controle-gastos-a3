# Controle de Gastos – Backend REST (Express + Firebase Auth + PostgreSQL)

API para controle de gastos pessoais: o usuário cadastra **categorias** (Alimentação, Salário...)
e **lançamentos** (receitas/despesas) e consulta um **resumo mensal**.

## Como rodar (todos os membros)
1. `npm install`
2. Criar projeto no Firebase Console → Authentication → ativar "E-mail/Senha".
3. Configurações do projeto → Contas de serviço → "Gerar nova chave privada".
   Salvar como `serviceAccountKey.json` na raiz (está no .gitignore).
4. `cp .env.example .env`
5. `docker compose up -d` (sobe o PostgreSQL já com as tabelas)
   - Se mudar o `db/schema.sql` depois: `docker compose down -v && docker compose up -d` (apaga os dados e recria).
6. `npm run dev` → http://localhost:3000/api/health

## Como testar o JWT
Crie um usuário no Firebase (console) e gere um ID Token (JWT) pela REST API:
POST https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=SUA_WEB_API_KEY
Body: { "email": "...", "password": "...", "returnSecureToken": true }
Use o `idToken` retornado: `Authorization: Bearer <idToken>` (expira em 1h).

## Rotas
| Método | Rota                         | Auth | Descrição |
|--------|------------------------------|------|-----------|
| GET    | /api/health                  | não  | Status da API |
| GET    | /api/me                      | sim  | Dados do usuário do token |
| GET/POST | /api/categories            | sim  | Listar / criar categoria |
| GET/PUT/DELETE | /api/categories/:id  | sim  | Buscar / editar / excluir |
| GET/POST | /api/transactions          | sim  | Listar (filtros `?month=2026-11&category_id=1`) / criar |
| GET/PUT/DELETE | /api/transactions/:id | sim | Buscar / editar / excluir |
| GET    | /api/reports/summary         | sim  | Resumo do mês (`?month=YYYY-MM`) |

### Exemplos de corpo
Categoria: `{ "name": "Alimentação", "type": "expense" }`  (type: `income` ou `expense`)
Lançamento: `{ "category_id": 1, "description": "Mercado", "amount": 152.90, "date": "2026-11-20" }`

## Regras já implementadas
- Cada usuário só acessa os próprios dados (filtro por `user_uid` do Firebase).
- Não é possível excluir categoria que tenha lançamentos (retorna 409).
- Nome de categoria é único por usuário (409 se duplicar).
- `amount` deve ser maior que 0.

## Divisão entre os 3 membros
- **Membro A – Autenticação e segurança:** `src/config/firebase.js`, `src/middlewares/auth.js`, perfis (admin/user)
- **Membro B – Banco de dados e CRUD:** `db/`, `src/repositories/`, `src/controllers/`, `src/routes/reports.js`
- **Membro C – Qualidade e documentação:** `src/middlewares/errorHandler.js`, validação, testes, Swagger, README e apresentação

## Plano de desenvolvimento
| Etapa | Membro A | Membro B | Membro C |
|-------|----------|----------|----------|
| 1. Setup | Criar projeto Firebase, chave de serviço, usuários de teste | Subir Postgres (docker), validar schema | Criar repositório Git, branches, coleção Postman/Insomnia |
| 2. Núcleo | Perfis via custom claims + middleware `requireRole` | Testar CRUD de categorias e lançamentos, ajustar regras | Validação de entrada (zod/joi) e respostas padronizadas |
| 3. Evolução | Rotas de admin (listar lançamentos de todos) e cadastro de usuário | Relatório mensal: filtros, paginação e comparativo entre meses | Swagger/OpenAPI + testes (jest/supertest) |
| 4. Entrega | Revisar segurança (CORS, helmet, rate limit) | Revisar queries, índices e tratamento de erros do banco | README final, slides/apresentação |
