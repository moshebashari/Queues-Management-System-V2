'use strict';
/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('business_shops', 'address', { // 'Users' is the table name
      type: Sequelize.STRING, // data type, e.g., STRING, INTEGER, BOOLEAN
      allowNull: false,
      unique: true
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('business_shop', 'address');
  }
};