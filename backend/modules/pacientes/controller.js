const { pacientes } = require('../../services/db.service');

async function criar(req, res) {
  try {
    const data = {
      ...req.body,
      clinicId: req.user.clinicId,
      createdAt: new Date().toISOString()
    };
    const result = await pacientes.insert(data);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

async function listar(req, res) {
  try {
    const dados = await pacientes.find({ clinicId: req.user.clinicId });
    res.json(dados);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

// NOVA FUNÇÃO
async function remover(req, res) {
  try {
    const { id } = req.params;
    const numRemoved = await pacientes.remove({ _id: id }, {});
    if (numRemoved === 0) {
      return res.status(404).json({ erro: 'Paciente não encontrado.' });
    }
    res.json({ mensagem: 'Paciente removido com sucesso.' });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

module.exports = { criar, listar, remover };
