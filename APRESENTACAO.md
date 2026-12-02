# Roteiro da apresentação (cerca de 10 minutos)

Preparação antes de começar: Docker Desktop aberto, `docker compose up -d`, `npm run dev` rodando, Thunder Client com o ambiente `local` e os tokens `token_admin` e `token_comum` gerados há menos de 1 hora (gere de novo logo antes de entrar). Deixe o `/api/docs` aberto em uma aba.

## Quem fala o quê
| Tempo | Quem | Conteúdo |
|-------|------|----------|
| 1 min | C | Tema, objetivo e requisitos do trabalho (tabela do README) |
| 1 min | C | Arquitetura: rotas, controllers, repositories, middlewares |
| 3 min | A | Firebase, JWT, perfis, segurança (demonstração 1) |
| 3 min | B | Banco, CRUD, regras e relatórios (demonstração 2) |
| 2 min | C | Validação, Swagger, testes (demonstração 3) e encerramento |

## Demonstração 1 – Autenticação e segurança (Membro A)
1. `GET /api/me` sem token → **401**.
2. Gerar o token no Firebase (login) e mostrar o JWT; se quiserem, colar em jwt.io para mostrar o `uid`, o `email` e o `role`.
3. `GET /api/me` com `token_comum` → 200 com `role: user`.
4. `GET /api/admin/users` com `token_comum` → **403**; com `token_admin` → 200.
5. `PUT /api/admin/users/:uid/role` trocando o perfil de alguém, e lembrar que a pessoa precisa de um novo token.
6. Mostrar os cabeçalhos da resposta (helmet) e explicar o rate limit: 100 por minuto e 10 cadastros por 15 minutos.

## Demonstração 2 – Banco, CRUD e relatórios (Membro B)
1. Mostrar o `db/schema.sql` e o container no Docker Desktop.
2. `POST /api/categories` (Alimentação, expense) e (Salário, income).
3. Repetir a mesma categoria → **409** (nome único por usuário).
4. `POST /api/transactions` (Mercado, 152.90) e um salário; depois `GET /api/transactions?month=2026-11&page=1&limit=5`.
5. `DELETE` da categoria que tem lançamentos → **409**.
6. `GET /api/reports/summary?month=2026-11` e `GET /api/reports/compare?month=2026-11`.
7. `GET /api/admin/transactions` com `token_admin`, mostrando lançamentos de todos os usuários.
8. Explicar em uma frase por que o filtro por mês usa intervalo de datas (aproveita o índice).

## Demonstração 3 – Qualidade (Membro C)
1. `POST /api/transactions` com `amount: -5` → **400** com `details` dizendo o campo e o motivo.
2. Abrir `/api/docs`, usar **Authorize** e executar uma rota por ali.
3. Rodar `npm test` ao vivo e mostrar todos os testes passando.
4. Fechar mostrando a tabela de requisitos do README.

## Perguntas que o professor pode fazer
- **Por que o ID Token do Firebase é um JWT?** É um token assinado (RS256) com `uid`, `email` e outros dados. O servidor valida a assinatura e a validade com o Firebase Admin SDK, sem consultar o banco.
- **Como o perfil admin funciona?** Um *custom claim* `role` gravado no usuário do Firebase e embutido no JWT. O middleware `requireRole` lê esse campo.
- **Como garantem que um usuário não vê dados de outro?** Todas as queries filtram por `user_uid`, que vem do token validado e nunca do corpo da requisição.
- **O que impede SQL injection?** Queries parametrizadas (`$1`, `$2`) com o driver `pg`.
- **Por que o banco está em container?** Ambiente igual para os três membros e requisito de SGBD externo, sem instalar PostgreSQL na máquina.
- **O que seria necessário para publicar?** Banco em nuvem (`DB_SSL=true` no `.env`), `CORS_ORIGIN` com o domínio do front e um serviço de hospedagem. Ficou fora do escopo por escolha do grupo.

## Checklist final antes de entregar
- [ ] `npm test` passa em todas as máquinas do grupo
- [ ] `serviceAccountKey.json` está no repositório com esse nome exato (uma extensão só) e o `.env` **não** está
- [ ] README atualizado e `.env.example` completo
- [ ] Coleção do Thunder Client exportada e incluída no repositório (sem tokens dentro)
- [ ] Todos os membros têm commits no repositório
- [ ] Ensaio feito pelo menos uma vez, cronometrado
