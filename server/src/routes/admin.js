const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin');
const { authenticate, requireAdmin } = require('../middlewares/auth');

// Public Helper for Dev (Ideally protected or scripts only)
router.post('/promote/:email', AdminController.promoteToSuperAdmin);

// Protected Admin Routes
router.use(authenticate);
router.use(requireAdmin);

router.get('/stats', AdminController.getSystemStats);
router.get('/tenants', AdminController.listTenants);
router.patch('/tenants/:id/suspend', AdminController.suspendTenant);

module.exports = router;
