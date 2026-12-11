'use strict';
/** @type {import('sequelize-cli').Migration} */
const { FACILITY_COMPANIES_DOCUMENT_TYPES } = require("../constants");
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('facility_company_documents', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      facility_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'facility_companies',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      document_type: {
        type: Sequelize.ENUM(...Object.values(FACILITY_COMPANIES_DOCUMENT_TYPES))
      },
      file_url: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      is_current: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('facility_company_documents');
  }
};