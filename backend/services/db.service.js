const Datastore = require('nedb-promises');

const agendaDB = Datastore.create({
  filename: './database/agenda.db',
  autoload: true
});

const pacienteDB = Datastore.create({
  filename: './database/paciente.db',
  autoload: true
});

const prontuarioDB = Datastore.create({
  filename: './database/prontuario.db',
  autoload: true
});

const usuarioDB = Datastore.create({
  filename: './database/usuario.db',
  autoload: true
});

const agenda = {
  insert: (data) => agendaDB.insert(data),
  find: (query) => agendaDB.find(query),
  findOne: (query) => agendaDB.findOne(query),
  update: (query, update, options) => agendaDB.update(query, update, options),
  remove: (query, options) => agendaDB.remove(query, options),
};

const pacientes = {
  insert: (data) => pacienteDB.insert(data),
  find: (query) => pacienteDB.find(query),
  findOne: (query) => pacienteDB.findOne(query),
  update: (query, update, options) => pacienteDB.update(query, update, options),
  remove: (query, options) => pacienteDB.remove(query, options),
};

const prontuarios = {
  insert: (data) => prontuarioDB.insert(data),
  find: (query) => prontuarioDB.find(query),
  findOne: (query) => prontuarioDB.findOne(query),
  update: (query, update, options) => prontuarioDB.update(query, update, options),
  remove: (query, options) => prontuarioDB.remove(query, options),
};

const usuarios = {
  insert: (data) => usuarioDB.insert(data),
  find: (query) => usuarioDB.find(query),
  findOne: (query) => usuarioDB.findOne(query),
  update: (query, update, options) => usuarioDB.update(query, update, options),
  remove: (query, options) => usuarioDB.remove(query, options),
};

module.exports = { agenda, pacientes, prontuarios, usuarios };
