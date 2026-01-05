const UserService = require('../services/user');
const logger = require('../utils/logger'); // Assuming logger exists, original code used console.error

class UserController {
  // GET /api/users
  static async listUsers(req, res) {
    try {
      const { tenantId } = req.user;
      const users = await UserService.getUsersByTenant(tenantId);
      res.json(users);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('List users error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // POST /api/users (Add Team Member)
  static async createUser(req, res) {
    try {
      const { email, password, role } = req.body;
      const { tenantId } = req.user;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
      }

      const result = await UserService.createUser({ email, password, role }, tenantId);
      res.status(201).json(result);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Create user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // DELETE /api/users/:id
  static async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const { tenantId } = req.user;
      const currentUserId = req.user.id;

      await UserService.deleteUser(id, tenantId, currentUserId);
      res.status(204).send();
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Delete user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = UserController;
