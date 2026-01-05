const { Tenant, User, Document } = require('../models');

class AdminService {
  /**
   * Get system statistics
   * @returns {Promise<Object>} System statistics
   */
  static async getSystemStats() {
    const totalTenants = await Tenant.count();
    const totalUsers = await User.count();
    const totalDocs = await Document.count();

    const storageUsage = `${(totalDocs * 0.5).toFixed(2)} MB`; // Avg 0.5MB per doc

    return {
      tenants: totalTenants,
      users: totalUsers,
      documents: totalDocs,
      storage: storageUsage,
    };
  }

  /**
   * List all tenants with stats
   * @returns {Promise<Array>} List of tenants
   */
  static async listTenants() {
    const tenants = await Tenant.findAll({
      include: [
        { model: User, attributes: ['id'] },
        { model: Document, attributes: ['id'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    return tenants.map((t) => ({
      id: t.id,
      name: t.name,
      plan: t.plan,
      status: t.status,
      userCount: t.Users.length,
      docCount: t.Documents.length,
      createdAt: t.createdAt,
    }));
  }

  /**
   * Suspend or unsuspend a tenant
   * @param {string} id - Tenant ID
   * @returns {Promise<Object>} Status message
   */
  static async suspendTenant(id) {
    const tenant = await Tenant.findByPk(id);

    if (!tenant) {
      throw { status: 404, message: 'Tenant not found' };
    }

    tenant.status = tenant.status === 'active' ? 'suspended' : 'active';
    await tenant.save();

    return { message: `Tenant ${tenant.status}`, status: tenant.status };
  }

  /**
   * Promote user to super admin
   * @param {string} email - User email
   * @returns {Promise<Object>} Success message
   */
  static async promoteToSuperAdmin(email) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    user.role = 'super_admin';
    await user.save();

    return { message: `User ${email} promoted to super_admin` };
  }
}

module.exports = AdminService;
