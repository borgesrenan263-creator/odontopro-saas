const XLSX = require('xlsx');
const { agendaDB } = require('./db.service');

exports.exportarAgenda = async (res) => {
  try {
    const rows = await agendaDB.find({});

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Agenda");

    XLSX.writeFile(wb, "relatorio_agenda.xlsx");

    res.send("📊 Relatório gerado!");
  } catch (err) {
    res.status(500).send(err);
  }
};
