const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user');
const { authenticate, requireTenant } = require('../middlewares/auth');

router.use(authenticate);
router.use(requireTenant);

router.get('/', UserController.listUsers);
router.post('/', UserController.createUser);
router.delete('/:id', UserController.deleteUser);

module.exports = router;
