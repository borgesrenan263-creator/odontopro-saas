const express = require('express');
const router = express.Router();

const controller = require('../controllers/agenda.controller');

router.post('/', controller.criar);
router.get('/', controller.listar);
router.patch('/:id/pagar', controller.marcarPago);

module.exports = router;
