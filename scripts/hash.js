const { Writable } = require('node:stream');
const readline = require('node:readline');
const { hashPassword } = require('../lib/password');

if (!process.stdin.isTTY) {
  console.error('Run this command in an interactive terminal.');
  process.exitCode = 1;
} else {
  // Suppress terminal echo while the password is entered.
  const silentOutput = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const input = readline.createInterface({ input: process.stdin, output: silentOutput, terminal: true });
  process.stdout.write('Enter an editor password (at least 12 characters): ');
  input.question('', async (password) => {
    input.close();
    process.stdout.write('\n');
    if (password.length < 12 || password.length > 256) {
      console.error('Use 12 to 256 characters.');
      process.exitCode = 1;
      return;
    }
    console.log('ADMIN_PASSWORD_HASH=' + await hashPassword(password));
  });
}
