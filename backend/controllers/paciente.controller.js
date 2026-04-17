const pacienteDB = require('../services/db.service');

// criar paciente
async function criar(req, res) {
  const data = {
    ...req.body,
    clinicId: req.user.clinicId
  };

  const result = await pacienteDB.insert(data);
  res.json(result);
}

// listar pacientes
async function listar(req, res) {
  const data = await pacienteDB.find({
    clinicId: req.user.clinicId
  });

  res.json(data);
}

module.exports = {
  criar,
  listar
};
