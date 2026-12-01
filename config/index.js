const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });

// Keep runtime credentials in the ignored .env file or the host environment.
function loadConfig() {
  const { MONGODB_URI, SESSION_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD_HASH } = process.env;
  const port = Number(process.env.PORT || 3000);
  const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);

  const invalid = [];
  if (!/^mongodb(?:\+srv)?:\/\//.test(MONGODB_URI || '')) invalid.push('MONGODB_URI');
  if (Buffer.byteLength(SESSION_SECRET || '') < 32) invalid.push('SESSION_SECRET');
  if (!ADMIN_USERNAME?.trim()) invalid.push('ADMIN_USERNAME');
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(ADMIN_PASSWORD_HASH || '')) invalid.push('ADMIN_PASSWORD_HASH');
  if (!Number.isInteger(port) || port < 1 || port > 65535) invalid.push('PORT');
  if (!Number.isInteger(proxyHops) || proxyHops < 0) invalid.push('TRUST_PROXY_HOPS');
  if (invalid.length) {
    const error = new Error('Missing or malformed settings: ' + invalid.join(', '));
    error.name = 'ConfigurationError';
    throw error;
  }

  return {
    mongoUri: MONGODB_URI, sessionSecret: SESSION_SECRET, username: ADMIN_USERNAME,
    passwordHash: ADMIN_PASSWORD_HASH, production: process.env.NODE_ENV === 'production',
    port, proxyHops
  };
}

module.exports = loadConfig;
