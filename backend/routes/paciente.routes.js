const express = require('express');
const router = express.Router();

const controller = require('../controllers/paciente.controller');

router.post('/', controller.criar);
router.get('/', controller.listar);

module.exports = router;
