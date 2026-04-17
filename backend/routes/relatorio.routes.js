const express = require('express');
const router = express.Router();
const { exportExcel } = require('../controllers/relatorio.controller');

router.get('/excel', exportExcel);

module.exports = router;
