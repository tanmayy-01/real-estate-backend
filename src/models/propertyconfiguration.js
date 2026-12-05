'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PropertyConfiguration extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      PropertyConfiguration.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });
    }
  }
  PropertyConfiguration.init({
    property_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    configuration_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    area_sqft: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    total_units: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    available_units: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    price: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    floor_plan_url: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'PropertyConfiguration',
    tableName: 'property_configurations',
    underscored: false
  });
  return PropertyConfiguration;
};