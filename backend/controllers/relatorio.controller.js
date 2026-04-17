const XLSX = require('xlsx');
const { agendaDB } = require('../services/db.service');

async function exportExcel(req, res) {
  const { mes, ano } = req.query;

  const consultas = await agendaDB.find({});

  const filtradas = consultas.filter(c => {
    const d = new Date(c.createdAt);
    return (!mes || d.getMonth() + 1 == mes) &&
           (!ano || d.getFullYear() == ano);
  });

  const dados = filtradas.map(c => ({
    Paciente: c.pacienteNome,
    Data: c.data,
    Hora: c.hora,
    Procedimento: c.procedimento,
    Valor: c.valor || 0,
    Status: c.statusPagamento || 'pendente'
  }));

  const ws = XLSX.utils.json_to_sheet(dados);
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, ws, "Relatorio");

  const filePath = './relatorio.xlsx';
  XLSX.writeFile(wb, filePath);

  res.download(filePath);
}

module.exports = { exportExcel };
