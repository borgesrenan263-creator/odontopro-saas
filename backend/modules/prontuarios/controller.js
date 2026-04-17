const { prontuarios, agenda } = require('../../services/db.service');
const fs = require('fs');
const path = require('path');

// Criar novo registro com upload de imagens e odontograma
async function criar(req, res) {
  try {
    const { pacienteId, pacienteNome, data, descricao, procedimento, consultaId, odontograma } = req.body;
    const clinicId = req.user.clinicId;

    if (!pacienteId || !pacienteNome || !data || !descricao) {
      return res.status(400).json({ erro: 'Campos obrigatórios: pacienteId, pacienteNome, data, descricao' });
    }

    // Processar imagens enviadas
    const imagens = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        imagens.push(`/uploads/${file.filename}`);
      });
    }

    // Se consultaId foi informado, podemos opcionalmente atualizar status da consulta ou apenas referenciar
    if (consultaId) {
      const consulta = await agenda.findOne({ _id: consultaId });
      if (!consulta) {
        return res.status(400).json({ erro: 'Consulta não encontrada.' });
      }
      // Pode-se marcar a consulta como realizada se desejar (opcional)
      // await agenda.update({ _id: consultaId }, { $set: { status: 'realizada' } });
    }

    const novo = {
      pacienteId,
      pacienteNome,
      data,
      descricao,
      procedimento: procedimento || '',
      consultaId: consultaId || null,
      odontograma: odontograma ? JSON.parse(odontograma) : null, // espera-se string JSON
      imagens,
      clinicId,
      createdAt: new Date().toISOString()
    };

    const result = await prontuarios.insert(novo);
    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ erro: error.message });
  }
}

// Listar prontuários (inclui suporte a filtro por pacienteId e populate opcional da consulta)
async function listar(req, res) {
  try {
    const { pacienteId } = req.query;
    const clinicId = req.user.clinicId;
    const query = { clinicId };
    if (pacienteId) query.pacienteId = pacienteId;

    const dados = await prontuarios.find(query);
    dados.sort((a, b) => new Date(b.data) - new Date(a.data));
    
    // Opcional: popular dados da consulta associada
    for (let reg of dados) {
      if (reg.consultaId) {
        const consulta = await agenda.findOne({ _id: reg.consultaId });
        reg.consulta = consulta || null;
      } else {
        reg.consulta = null;
      }
    }

    res.json(dados);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

// Excluir registro (e remover imagens associadas)
async function remover(req, res) {
  try {
    const { id } = req.params;
    const registro = await prontuarios.findOne({ _id: id });
    if (!registro) {
      return res.status(404).json({ erro: 'Registro não encontrado.' });
    }

    // Remover imagens do disco
    if (registro.imagens && registro.imagens.length > 0) {
      registro.imagens.forEach(imgPath => {
        const fullPath = path.join(__dirname, '../../', imgPath);
        fs.unlink(fullPath, (err) => {
          if (err) console.error('Erro ao remover imagem:', err);
        });
      });
    }

    await prontuarios.remove({ _id: id }, {});
    res.json({ mensagem: 'Registro removido com sucesso.' });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

// Buscar consultas do paciente para dropdown
async function consultasDoPaciente(req, res) {
  try {
    const { pacienteId } = req.params;
    const clinicId = req.user.clinicId;
    const consultas = await agenda.find({ clinicId, pacienteNome: { $regex: new RegExp(pacienteId, 'i') } }); // Precisa melhorar: ideal usar pacienteId
    // Como nosso modelo de consulta não tem pacienteId (só nome), vamos filtrar por nome exato? Melhor ajustar depois.
    // Por enquanto, retornamos todas as consultas (o front filtrará pelo paciente selecionado)
    res.json(consultas);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
}

module.exports = { criar, listar, remover, consultasDoPaciente };
