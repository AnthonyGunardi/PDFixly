'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Create System Tenant
    await queryInterface.bulkInsert('Tenants', [{
      id: 1,
      name: 'System',
      plan: 'pro',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    }], { ignoreDuplicates: true });

    // 2. Create Super Admin User (Pass: superadmin)
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash('superadmin', 10);

    const existingUser = await queryInterface.rawSelect('Users', {
      where: { email: 'superadmin@mail.com' },
    }, ['id']);

    if (!existingUser) {
      await queryInterface.bulkInsert('Users', [{
        email: 'superadmin@mail.com',
        password_hash: hash,
        role: 'super_admin',
        tenantId: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', { email: 'superadmin@mail.com' }, {});
    // Don't delete tenant 1 as it might have other users
  }
};
