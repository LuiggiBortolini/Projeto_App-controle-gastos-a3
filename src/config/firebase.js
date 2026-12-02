// Inicializa o Firebase Admin com a API modular (funciona em qualquer versão recente do firebase-admin).
// O resto do projeto continua usando: const admin = require('../config/firebase'); admin.auth()...
const path = require('path');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const keyPath = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json');

const app = getApps().length
  ? getApps()[0]
  : initializeApp({ credential: cert(require(keyPath)) });

module.exports = { auth: () => getAuth(app) };