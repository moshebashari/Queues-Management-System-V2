'use strict';
/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('business_shops', 'contact_phone', { // 'Users' is the table name
      allowNull: false,
      type: Sequelize.STRING(10),
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('business_shop', 'contact_phone');
  }
};