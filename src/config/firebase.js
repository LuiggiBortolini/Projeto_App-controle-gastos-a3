const admin = require('firebase-admin');
const path = require('path');

const keyPath = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(require(keyPath)),
});

module.exports = admin;
