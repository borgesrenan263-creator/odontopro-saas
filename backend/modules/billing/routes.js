const express = require('express');
const router = express.Router();

const c = require('./controller');

router.get('/plan', c.getPlan);
router.post('/pix', c.gerarPix);

module.exports = router;
