'use strict';
/** @type {import('sequelize-cli').Migration} */
const { STAFF_ROLES, STAFF_STATUS } = require('../constants');
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('developer_staff', {
      staff_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      developer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'developer_profiles',
          key: 'developer_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      staff_role: {
        type: Sequelize.ENUM(...Object.values(STAFF_ROLES)),
        allowNull: false
      },
      can_manage_properties: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      can_manage_crm: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      can_track_payments: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      can_manage_marketing: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      can_manage_facility: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      status: {
        type: Sequelize.ENUM(...Object.values(STAFF_STATUS)),
        defaultValue: STAFF_STATUS.ACTIVE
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
    await queryInterface.dropTable('developer_staff');
  }
};