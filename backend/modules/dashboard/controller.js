const { agenda, pacientes } = require('../../services/db.service');

async function get(req, res) {
  try {
    const clinicId = req.user.clinicId;
    const consultas = await agenda.find({ clinicId });
    const todosPacientes = await pacientes.find({ clinicId });

    const totalConsultas = consultas.length;
    const faturamentoTotal = consultas.reduce((acc, c) => acc + (c.valor || 0), 0);
    const totalPago = consultas
      .filter(c => c.statusPagamento === 'pago')
      .reduce((acc, c) => acc + (c.valor || 0), 0);

    // Novos pacientes no mês atual
    const agora = new Date();
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1).toISOString();
    const novosPacientesMes = todosPacientes.filter(p => p.createdAt >= inicioMes).length;

    res.json({
      totalConsultas,
      faturamentoTotal,
      totalPago,
      totalPendente: faturamentoTotal - totalPago,
      novosPacientesMes
    });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

module.exports = { get };
