'use strict';
/** @type {import('sequelize-cli').Migration} */
const Employee = require('../models/Employee');
const { DataTypes, Sequelize } = require('sequelize');
const { getModelAttributes } = require('../utils/database');

module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex(
      'employees', // שם הטבלה ב-DB (בדרך כלל ברבים)
      ['business_id', 'employee_num'], // מערך של העמודה או העמודות שעליהן תרצה את האינדקס
      {
        name: "business_employee_num_idx",
        unique: true
      }
    );
    await queryInterface.addIndex(
      'employees', // שם הטבלה ב-DB (בדרך כלל ברבים)
      ['business_id', 'name'], // מערך של העמודה או העמודות שעליהן תרצה את האינדקס
      {
        name: "business_name_idx",
        unique: true
      }
    );
    await queryInterface.addIndex(
      'employees', // שם הטבלה ב-DB (בדרך כלל ברבים)
      ['business_id', 'contact_phone'], // מערך של העמודה או העמודות שעליהן תרצה את האינדקס
      {
        name: "business_phone_idx",
        unique: true
      }
    );
    await queryInterface.addIndex(
      'employees', // שם הטבלה ב-DB (בדרך כלל ברבים)
      ['business_id', 'employee_code'], // מערך של העמודה או העמודות שעליהן תרצה את האינדקס
      {
        name: "business_employee_code_idx",
        unique: true
      }
    );
   
  },
  async down(queryInterface, Sequelize) {
    const { tableName } = getModelAttributes(PedingEmployeeConfigs, Sequelize, DataTypes);
    await queryInterface.dropTable(tableName);
  }
};