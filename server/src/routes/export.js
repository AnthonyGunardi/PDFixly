const express = require('express');
const router = express.Router();
const ExportController = require('../controllers/export');

const { authenticate } = require('../middlewares/auth');

// fileUpload middleware is already in app.js
router.post('/', authenticate, ExportController.exportPdf);

module.exports = router;
