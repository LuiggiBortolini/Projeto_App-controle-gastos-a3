# Roteiro da apresentação (slides e prints, cerca de 10 minutos)

Apresentam: **Luiggi Bortolini**, **João Cunha** e **André Jaeger**. Não há demonstração ao vivo: os resultados aparecem em prints nos slides e na tabela do último slide.

## Quem fala o quê

| Slide | Conteúdo | Quem apresenta | Tempo |
|-------|----------|----------------|-------|
| 1 | Capa | Luiggi | 0:30 |
| 2 | Requisitos do trabalho | Luiggi | 1:00 |
| 3 | Arquitetura | Luiggi | 1:30 |
| 4 | Autenticação e segurança | João | 2:00 |
| 5 | Banco, CRUD e relatórios | André | 2:00 |
| 6 | Qualidade e documentação | Luiggi | 1:30 |
| 7 | Testes realizados e encerramento | Os três | 2:00 |

Passem a palavra dizendo o nome de quem vem a seguir (por exemplo: "agora o João explica como a autenticação funciona").

## O que falar em cada slide

**Slide 1 – Capa (Luiggi).** Apresente o tema (controle de gastos pessoais), a tecnologia (Express, Firebase Auth com JWT e PostgreSQL em Docker) e quem apresenta cada parte.

**Slide 2 – Requisitos (Luiggi).** Percorra a tabela: cada requisito do enunciado tem uma resposta direta no projeto. Diga que as partes opcionais (microserviços e publicação na internet) ficaram de fora por escolha.

**Slide 3 – Arquitetura (Luiggi).** O cliente envia o token a cada chamada, a API valida com o Firebase e consulta o PostgreSQL. Ponto principal: o `uid` vem do token e toda consulta filtra por ele, então ninguém vê dados de outro usuário.

**Slide 4 – Autenticação e segurança (João).**
- O ID Token do Firebase é um JWT assinado, e o servidor valida assinatura e validade com o Admin SDK, sem consultar o banco.
- O perfil (admin ou user) é um *custom claim* dentro do token, lido pelo middleware `requireRole`.
- Proteções: helmet, CORS configurável, limite de 100 requisições por minuto e 10 cadastros por 15 minutos, corpo de até 100 kb e SQL parametrizado.

**Slide 5 – Banco, CRUD e relatórios (André).**
- Duas tabelas ligadas por chave estrangeira. As regras ficam no banco e na API: nome de categoria único por usuário, valor maior que 0 e categoria com lançamentos não pode ser excluída.
- Além do CRUD: resumo mensal, comparativo entre meses e rota de admin com os lançamentos de todos.
- O filtro por mês usa intervalo de datas para o banco aproveitar o índice.

**Slide 6 – Qualidade e documentação (Luiggi).** Validação com zod devolvendo 400 com o campo e o motivo, formato de erro único para toda a API, Swagger em `/api/docs` e testes automáticos com Jest e Supertest.

**Slide 7 – Testes realizados (os três).** João explica as duas primeiras linhas da tabela (401 e 403), André as duas do meio (409 e relatório) e Luiggi as duas últimas (400 e `npm test`). Feche agradecendo.

## Prints para tirar

Tirem todos antes da apresentação e coloquem cada um em um slide extra logo depois do slide indicado, com a imagem grande e uma legenda curta. Se o editor dos slides permitir, basta inserir a imagem no slide.

| Print | O que mostrar | Depois do slide | Quem explica |
|-------|---------------|-----------------|--------------|
| A | Terminal com "API rodando em http://localhost:3000/api" e a resposta de `GET /api/health/db` (`{"status":"ok","database":"ok"}`), mais o Docker Desktop com o container do banco ativo | 3 | Luiggi |
| B | Thunder Client: `GET /api/me` sem token devolvendo **401** | 4 | João |
| C | Thunder Client: usuário comum em `GET /api/admin/users` devolvendo **403**, e o mesmo com o token de admin devolvendo 200 | 4 | João |
| D | `POST /api/categories` com nome repetido devolvendo **409** | 5 | André |
| E | `GET /api/reports/summary?month=...` com receitas, despesas, saldo e total por categoria | 5 | André |
| F | Tela do Swagger em `/api/docs`, com as rotas listadas | 6 | Luiggi |
| G | `POST /api/transactions` com valor negativo devolvendo **400** com o campo `details` | 6 | Luiggi |
| H | Terminal com o resultado do `npm test` (todas as suites e testes passando) | 7 | Luiggi |

Cuidados com os prints:
- Cubram ou apaguem tokens, e-mails reais e o `uid` das respostas.
- Nunca mostrem a Web API Key nem o conteúdo da `serviceAccountKey.json`.
- Tirem os prints com a janela grande o bastante para o texto ficar legível quando projetado.

## Perguntas que o professor pode fazer

- **Por que o ID Token do Firebase é um JWT?** É um token assinado com `uid`, `email` e outros dados. O servidor valida a assinatura e a validade com o Firebase Admin SDK, sem consultar o banco.
- **Como o perfil admin funciona?** Um *custom claim* `role` gravado no usuário do Firebase e embutido no JWT. O middleware `requireRole` lê esse campo.
- **Como garantem que um usuário não vê dados de outro?** Todas as queries filtram por `user_uid`, que vem do token validado e nunca do corpo da requisição.
- **O que impede SQL injection?** Queries parametrizadas (`$1`, `$2`) com o driver `pg`.
- **Por que o banco está em container?** Ambiente igual para todos e requisito de SGBD externo, sem instalar PostgreSQL na máquina.
- **O que seria necessário para publicar?** Banco em nuvem (`DB_SSL=true` no `.env`), `CORS_ORIGIN` com o domínio do front e um serviço de hospedagem. Ficou fora do escopo por escolha.
- **Por que a chave do Firebase está no repositório?** Foi uma decisão por ser trabalho acadêmico. Em um projeto real ela ficaria fora do Git e seria revogada em caso de vazamento.

## Se algo der errado na hora

- Se o projetor ou o computador falhar, os prints e a tabela do slide 7 contam a história sozinhos.
- Se alguém esquecer a fala, o texto do slide e as notas do apresentador (visão do apresentador nos slides) servem de guia.
- Se perguntarem algo que não sabem, digam que não têm certeza e que verificam no código, em vez de inventar.

## Checklist antes de apresentar

- [ ] Todos os prints tirados e colocados nos slides, sem tokens nem dados pessoais visíveis
- [ ] Slides revisados e exportados em PDF como cópia reserva
- [ ] Ensaio feito pelo menos uma vez, cronometrado, com a troca de quem fala
- [ ] `npm test` passando na máquina que vai ser usada
- [ ] `serviceAccountKey.json` no repositório com esse nome exato (uma extensão só) e o `.env` fora dele
- [ ] README do GitHub atualizado e repositório com os commits de todos
