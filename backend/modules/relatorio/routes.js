const express = require('express');
const router = express.Router();
const XLSX = require('xlsx');
const db = require('../../services/db.service');

router.get('/excel', async (req, res) => {
  const data = await db.find({});

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, ws, "Relatorio");

  const file = './relatorio.xlsx';
  XLSX.writeFile(wb, file);

  res.download(file);
});

module.exports = router;
