const agendaDB = require('../services/db.service');

// criar consulta
async function criar(req, res) {
  const data = {
    ...req.body,
    clinicId: req.user.clinicId,
    statusPagamento: 'pendente'
  };

  const result = await agendaDB.insert(data);
  res.json(result);
}

// listar consultas
async function listar(req, res) {
  const data = await agendaDB.find({
    clinicId: req.user.clinicId
  });

  res.json(data);
}

// marcar como pago
async function marcarPago(req, res) {
  const { id } = req.params;

  const consulta = await agendaDB.findOne({ _id: id });

  if (!consulta) {
    return res.status(404).json({ erro: 'Consulta não encontrada' });
  }

  await agendaDB.update(
    { _id: id },
    { $set: { statusPagamento: 'pago' } }
  );

  res.json({ mensagem: '💰 Consulta marcada como paga' });
}

module.exports = {
  criar,
  listar,
  marcarPago
};
