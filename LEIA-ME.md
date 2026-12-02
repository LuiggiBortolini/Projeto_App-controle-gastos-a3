# Etapa 4 – Entrega (um bloco só)

Gerada em cima do repositório real do grupo (Projeto_App-controle-gastos-a3), mantendo o `allowScripts` do package.json.

1. Copie TUDO desta pasta para a raiz do projeto, escolhendo "Substituir".
2. Renomeie a chave para o nome que a API procura: `git mv serviceAccountKey.json.json serviceAccountKey.json`
   (o `.gitignore` desta etapa ignora só `node_modules` e `.env`, então a chave continua no repositório, como o grupo decidiu).
3. `npm install` (entram helmet e express-rate-limit; isso atualiza o package-lock.json, então commitem o lock também).
4. `npm test`

Se o banco já existe e vocês não querem apagar os dados, rodem a migração dos índices (comando no README, seção Como rodar).
