const { User } = require('../models');
const bcrypt = require('bcryptjs');


class UserService {
  /**
   * Get users by tenant ID.
   * @param {number} tenantId
   * @returns {Promise<Array>} List of users
   */
  static async getUsersByTenant(tenantId) {
    return await User.findAll({
      where: { tenantId },
      attributes: ['id', 'email', 'role', 'createdAt'],
    });
  }

  /**
   * Create a new user.
   * @param {Object} params
   * @param {string} params.email
   * @param {string} params.password
   * @param {string} params.role
   * @param {number} tenantId
   * @returns {Promise<Object>} Created user details
   */
  static async createUser({ email, password, role }, tenantId) {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      throw { status: 409, message: 'User already exists' };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password_hash: hashedPassword,
      role: role || 'member',
      tenantId: tenantId,
    });

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      message: 'User created',
    };
  }

  /**
   * Delete a user.
   * @param {number} id
   * @param {number} tenantId
   * @param {number} currentUserId
   */
  static async deleteUser(id, tenantId, currentUserId) {
    if (Number(id) === currentUserId) {
      throw { status: 400, message: 'Cannot delete yourself' };
    }

    const user = await User.findOne({ where: { id, tenantId } });
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    await user.destroy();
  }
}

module.exports = UserService;
