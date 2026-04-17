const express = require('express');
const router = express.Router();
const c = require('./controller');
const upload = require('./upload');

// Rota para criar com upload de múltiplas imagens (campo 'imagens')
router.post('/', upload.array('imagens', 10), c.criar);
router.get('/', c.listar);
router.delete('/:id', c.remover);
router.get('/consultas/:pacienteId', c.consultasDoPaciente); // para dropdown

module.exports = router;
