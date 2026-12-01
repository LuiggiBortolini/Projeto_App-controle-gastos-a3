// Define o perfil (custom claim "role") de um usuário do Firebase.
// Rodar na RAIZ do projeto:  node scripts/set-role.js email@exemplo.com admin
require('dotenv').config();
const admin = require('../src/config/firebase');

async function main() {
  const [, , email, role] = process.argv;

  if (!email || !['admin', 'user'].includes(role)) {
    console.log('Uso: node scripts/set-role.js <email> <admin|user>');
    process.exit(1);
  }

  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { role });
  console.log(`OK: ${email} agora tem o perfil "${role}".`);
  console.log('O usuário precisa gerar um NOVO token (fazer login de novo) para o perfil valer.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Erro:', err.message);
  process.exit(1);
});
