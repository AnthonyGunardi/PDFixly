const express = require('express');
const router = express.Router();
const DocumentController = require('../controllers/document');
const { authenticate, requireTenant } = require('../middlewares/auth');
const { uploadLimiter } = require('../middlewares/rateLimiter');

// All routes require login AND tenant context
router.use(authenticate);
router.use(requireTenant);

router.post('/upload', uploadLimiter, DocumentController.uploadDocument);
router.get('/', DocumentController.listDocuments);
router.post('/:id/rpc/data', DocumentController.previewDocument);
router.get('/:id', DocumentController.getDocument);
router.get('/:id/download', DocumentController.downloadDocument);
router.post('/:id/detect-fonts', DocumentController.detectFonts);
router.delete('/:id', DocumentController.deleteDocument);

module.exports = router;
