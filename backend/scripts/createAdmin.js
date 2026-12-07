// One-time setup: create (or reset the password of) the administrator account.
//
//   npm run create-admin
//
// The password is typed at a hidden prompt, hashed with bcrypt and never
// stored or printed in plain text. There is no public registration endpoint.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const readline = require('readline');
const bcrypt = require('bcrypt');
const pool = require('../src/config/database');

const MIN_LENGTH = 12;

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      // Print the question once, then swallow echoed characters.
      rl._writeToOutput = (text) => {
        if (text.includes(question)) process.stdout.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main() {
  // ADMIN_EMAIL / ADMIN_PASSWORD may be supplied by the environment for
  // automated setups; otherwise the script asks for them.
  const email = (process.env.ADMIN_EMAIL || await ask('Admin email: ')).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
    throw new Error('That does not look like a valid email address.');
  }

  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    password = await ask(`Password (at least ${MIN_LENGTH} characters): `, { hidden: true });
    const again = await ask('Repeat password: ', { hidden: true });
    if (password !== again) throw new Error('The two passwords do not match.');
  }
  if (password.length < MIN_LENGTH) {
    throw new Error(`Password must be at least ${MIN_LENGTH} characters long.`);
  }

  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.execute(
    `INSERT INTO admins (email, password_hash) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [email, hash]
  );
  console.log(result.affectedRows === 1
    ? `Administrator ${email} created.`
    : `Password updated for ${email}.`);
}

main()
  .catch((err) => {
    console.error(`Could not create the administrator: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
