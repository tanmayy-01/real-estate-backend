"use strict";

const {
  PROPERTY_TYPES,
  PROPERTY_LISTING_PURPOSES,
  PROPERTY_LISTING_CATEGORIES,
  PROPERTY_STATUS,
  CITY,
  STATE,
  COUNTRY,
  AMENITIES,
  STATUS,
} = require("../constants");

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("properties", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      developer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "developer_profiles",
          key: "developer_id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      property_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      property_type: {
        type: Sequelize.ENUM(...Object.values(PROPERTY_TYPES)),
        allowNull: false,
      },
      listing_purpose: {
        type: Sequelize.ENUM(...Object.values(PROPERTY_LISTING_PURPOSES)),
        allowNull: false,
      },
      listing_category: {
        type: Sequelize.ENUM(...Object.values(PROPERTY_LISTING_CATEGORIES)),
        allowNull: false,
      },
      property_status: {
        type: Sequelize.ENUM(...Object.values(PROPERTY_STATUS)),
        allowNull: false,
      },
      city: {
        type: Sequelize.ENUM(...Object.values(CITY)),
        allowNull: false,
      },
      state: {
        type: Sequelize.ENUM(...Object.values(STATE)),
        allowNull: false,
      },
      country: {
        type: Sequelize.ENUM(...Object.values(COUNTRY)),
        allowNull: false,
      },
      locality: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      postal_code: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false,
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false,
      },
      total_area: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },
      total_units: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      num_towers: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      num_floors: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      starting_price: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
      },
      year_built: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      builder_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      amenities: {
        type: Sequelize.ENUM(...Object.values(AMENITIES)),
        allowNull: false,
      },
      approval_status: {
        type: Sequelize.ENUM(...Object.values(STATUS)),
        allowNull: false,
        defaultValue: STATUS.PENDING,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("properties");
  },
};
