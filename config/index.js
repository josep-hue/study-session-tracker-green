const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });

// Keep runtime credentials in the ignored .env file or the host environment.
function loadConfig() {
  const { MONGODB_URI, SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD_HASH } = process.env;
  const port = Number(process.env.PORT || 3000);
  const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);

  if (!/^mongodb(?:\+srv)?:\/\//.test(MONGODB_URI || '') ||
      Buffer.byteLength(SESSION_SECRET || '') < 32 ||
      !ADMIN_USERNAME?.trim() ||
      !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(ADMIN_PASSWORD_HASH || '') ||
      !Number.isInteger(port) || port < 1 || port > 65535 ||
      !Number.isInteger(proxyHops) || proxyHops < 0) {
    throw new Error('Check the required settings in .env.example.');
  }

  return {
    mongoUri: MONGODB_URI, sessionSecret: SESSION_SECRET, username: ADMIN_USERNAME,
    passwordHash: ADMIN_PASSWORD_HASH, production: process.env.NODE_ENV === 'production',
    port, proxyHops
  };
}

module.exports = loadConfig;
