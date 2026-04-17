const { agenda } = require('../../services/db.service');

async function criar(req, res) {
  try {
    const { pacienteNome, data, hora, procedimento, valor } = req.body;
    const clinicId = req.user.clinicId;

    // Verificar conflito de horário
    const consultaExistente = await agenda.findOne({ clinicId, data, hora });
    if (consultaExistente) {
      return res.status(409).json({ erro: 'Já existe uma consulta agendada para este dia e horário.' });
    }

    // Validar horário comercial
    const [horaNum] = hora.split(':').map(Number);
    if (horaNum < 8 || horaNum >= 18) {
      return res.status(400).json({ erro: 'Horário fora do expediente (08:00 às 18:00).' });
    }

    const novaConsulta = {
      pacienteNome,
      data,
      hora,
      procedimento,
      valor: parseFloat(valor) || 0,
      clinicId,
      statusPagamento: 'pendente',
      createdAt: new Date().toISOString()
    };
    const result = await agenda.insert(novaConsulta);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

async function listar(req, res) {
  try {
    const dados = await agenda.find({ clinicId: req.user.clinicId });
    res.json(dados);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

async function pagar(req, res) {
  try {
    const { id } = req.params;
    await agenda.update({ _id: id }, { $set: { statusPagamento: 'pago' } });
    res.json({ mensagem: '💰 Consulta paga!' });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

// NOVA FUNÇÃO
async function remover(req, res) {
  try {
    const { id } = req.params;
    const numRemoved = await agenda.remove({ _id: id }, {});
    if (numRemoved === 0) {
      return res.status(404).json({ erro: 'Consulta não encontrada.' });
    }
    res.json({ mensagem: 'Consulta cancelada com sucesso.' });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

module.exports = { criar, listar, pagar, remover };
