'use strict';
/** @type {import('sequelize-cli').Migration} */
const PedingEmployeeConfigs = require('../models/PedingEmployeeConfigs');
const { DataTypes, Sequelize } = require('sequelize');
const { getModelAttributes } = require('../utils/database');

module.exports = {
  async up(queryInterface) {
    const { tableName, attributes } = getModelAttributes(PedingEmployeeConfigs, Sequelize, DataTypes)
    await queryInterface.createTable(tableName, attributes);

    await queryInterface.addIndex(
      'pending_employee_configs', // שם הטבלה ב-DB (בדרך כלל ברבים)
      ['effective_date'], // מערך של העמודה או העמודות שעליהן תרצה את האינדקס
    );
    await queryInterface.addIndex(
      'pending_employee_configs', // שם הטבלה ב-DB (בדרך כלל ברבים)
      ['employee_id', 'config_name', 'effective_date'], // מערך של העמודה או העמודות שעליהן תרצה את האינדקס
      {
        name: "idx_employee_config_name_date",
        unique: true
      }
    );
  },
  async down(queryInterface, Sequelize) {
    const { tableName } = getModelAttributes(PedingEmployeeConfigs, Sequelize, DataTypes);
    await queryInterface.dropTable(tableName);
  }
};