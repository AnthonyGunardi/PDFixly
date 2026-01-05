'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Documents', 'size', {
      type: Sequelize.INTEGER,
      allowNull: true, // Allow existing records to be null or run a script to update them
      defaultValue: 0
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Documents', 'size');
  }
};
