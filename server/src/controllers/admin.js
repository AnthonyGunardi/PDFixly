const AdminService = require('../services/admin');
const logger = require('../utils/logger');

class AdminController {
  /**
   * Get system stats.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getSystemStats(req, res) {
    try {
      const stats = await AdminService.getSystemStats();
      res.json(stats);
    } catch (error) {
      logger.error('Stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * List all tenants.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async listTenants(req, res) {
    try {
      const data = await AdminService.listTenants();
      res.json(data);
    } catch (error) {
      logger.error('List Tenants error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Suspend a tenant.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async suspendTenant(req, res) {
    try {
      const { id } = req.params;
      const result = await AdminService.suspendTenant(id);
      res.json(result);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Suspend error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Promote a user to super admin.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async promoteToSuperAdmin(req, res) {
    try {
      const { email } = req.params;
      const result = await AdminService.promoteToSuperAdmin(email);
      res.json(result);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = AdminController;
