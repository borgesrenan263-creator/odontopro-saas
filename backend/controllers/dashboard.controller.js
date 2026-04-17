const agendaDB = require('../services/db.service');
const pacienteDB = require('../services/db.service');

async function getDashboard(req, res) {
  const clinicId = req.user.clinicId;

  const consultas = await agendaDB.find({ clinicId });
  const pacientes = await pacienteDB.find({ clinicId });

  const totalConsultas = consultas.length;

  const faturamentoTotal = consultas.reduce(
    (acc, c) => acc + (c.valor || 0),
    0
  );

  const totalPago = consultas
    .filter(c => c.statusPagamento === 'pago')
    .reduce((acc, c) => acc + (c.valor || 0), 0);

  const totalPendente = faturamentoTotal - totalPago;

  res.json({
    totalConsultas,
    faturamentoTotal,
    totalPago,
    totalPendente,
    novosPacientesMes: pacientes.length
  });
}

module.exports = { getDashboard };
