const express = require('express');
const router = express.Router();
const c = require('./controller');

router.get('/', c.listar);
router.post('/', c.criar);
router.delete('/:id', c.remover);

module.exports = router;
