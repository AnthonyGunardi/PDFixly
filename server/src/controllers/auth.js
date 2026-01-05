const AuthService = require('../services/auth');
const logger = require('../utils/logger');

class AuthController {
  /**
   * Register a new user and tenant.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async register(req, res) {
    try {
      const { email, password, tenantName } = req.body;

      if (!email || !password || !tenantName) {
        return res.status(400).json({ error: 'Email, password, and tenantName are required' });
      }

      const result = await AuthService.register({ email, password, tenantName });

      res.status(201).json({
        message: 'Registered successfully',
        ...result,
      });
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Register error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Login a user.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const result = await AuthService.login({ email, password });

      res.json({
        message: 'Login successful',
        ...result,
      });
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  /**
   * Get current user details.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  static async getMe(req, res) {
    try {
      const user = await AuthService.getUserById(req.user.id);

      res.json(user);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({ error: error.message });
      }
      logger.error('GetMe error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = AuthController;
