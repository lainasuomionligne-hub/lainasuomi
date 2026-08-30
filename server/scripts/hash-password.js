const bcrypt = require("bcryptjs");

const password = process.argv[2];

if (!password) {
  console.error('Usage : node scripts/hash-password.js "votre-mot-de-passe"');
  process.exit(1);
}

console.log(bcrypt.hashSync(password, 12));
