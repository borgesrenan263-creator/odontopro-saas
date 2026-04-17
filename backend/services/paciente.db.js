const Datastore = require('nedb-promises');

const pacienteDB = Datastore.create({
  filename: './database/pacientes.db',
  autoload: true
});

module.exports = { pacienteDB };
