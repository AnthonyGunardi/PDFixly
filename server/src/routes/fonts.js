const express = require('express');
const router = express.Router();
const FontController = require('../controllers/font');
const { authenticate, requireTenant } = require('../middlewares/auth');

router.use(authenticate);
router.use(requireTenant);

router.post('/', FontController.uploadFont);
router.get('/', FontController.listFonts);
router.delete('/:id', FontController.deleteFont);

module.exports = router;
