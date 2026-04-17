const express = require('express');
const router = express.Router();
const c = require('./controller');

router.get('/', c.get);

module.exports = router;
