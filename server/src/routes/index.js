const express = require('express');
const router = express.Router();
const exportRoutes = require('./export');
const authRoutes = require('./auth');
const documentRoutes = require('./documents');
const userRoutes = require('./users');
const adminRoutes = require('./admin');
const fontRoutes = require('./fonts');

router.use('/export', exportRoutes);
router.use('/auth', authRoutes);
router.use('/documents', documentRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/fonts', fontRoutes);

module.exports = router;
