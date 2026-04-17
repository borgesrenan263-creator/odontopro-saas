const express = require('express');
const router = express.Router();
const c = require('./controller');

router.post('/', c.criar);
router.get('/', c.listar);
router.patch('/:id/pagar', c.pagar);
router.delete('/:id', c.remover);   // NOVA ROTA

module.exports = router;
