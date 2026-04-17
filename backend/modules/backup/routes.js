const express = require('express');
const router = express.Router();
const c = require('./controller');

router.get('/download', c.downloadBackup);

module.exports = router;
