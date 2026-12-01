const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const deriveKey = require('node:util').promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, 64);
  return salt + ':' + key.toString('hex');
}

// Compare derived bytes without leaking how much of the password matched.
async function verifyPassword(password, hash) {
  const [salt, expected] = hash.split(':');
  const key = await deriveKey(password, salt, 64);
  return timingSafeEqual(key, Buffer.from(expected, 'hex'));
}

module.exports = { hashPassword, verifyPassword };
