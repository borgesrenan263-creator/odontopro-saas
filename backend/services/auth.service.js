const bcrypt = require('bcryptjs');

const admin = {
  email: "admin@clinica.com",
  senhaHash: bcrypt.hashSync("123456", 8)
};

function validarLogin(email, senha) {
  if (email !== admin.email) return null;

  const valido = bcrypt.compareSync(senha, admin.senhaHash);
  if (!valido) return null;

  return { email };
}

module.exports = { validarLogin };
