const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Tenant } = require('../models');

/**
 * Register a new user with a tenant.
 * @param {Object} params
 * @param {string} params.email
 * @param {string} params.password
 * @param {string} params.tenantName
 * @returns {Promise<Object>} { token, user }
 */
class AuthService {
  /**
   * Register a new user with a tenant.
   * @param {Object} params
   * @param {string} params.email
   * @param {string} params.password
   * @param {string} params.tenantName
   * @returns {Promise<Object>} { token, user }
   */
  static async register({ email, password, tenantName }) {
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw { status: 409, message: 'User already exists' };
    }

    const tenant = await Tenant.create({
      name: tenantName,
      status: 'active',
      plan: 'free',
    });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password_hash: hashedPassword,
      role: 'admin', // First user is admin of tenant
      tenantId: tenant.id,
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tenantId: tenant.id },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '24h' },
    );

    return { token, user: { id: user.id, email: user.email, role: user.role, tenantId: tenant.id } };
  }

  /**
   * Login a user.
   * @param {Object} params
   * @param {string} params.email
   * @param {string} params.password
   * @returns {Promise<Object>} { token, user }
   */
  static async login({ email, password }) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw { status: 401, message: 'Invalid credentials' };
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '24h' },
    );

    return { token, user: { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId } };
  }

  /**
   * Get user by ID.
   * @param {number} userId
   * @returns {Promise<Object>} User object
   */
  static async getUserById(userId) {
    const user = await User.findByPk(userId, {
      attributes: ['id', 'email', 'role', 'tenantId'],
    });
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }
    return user;
  }
}

module.exports = AuthService;
