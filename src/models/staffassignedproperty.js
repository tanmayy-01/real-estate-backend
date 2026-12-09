'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class StaffAssignedProperty extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      StaffAssignedProperty.belongsTo(models.DeveloperStaff, {
        foreignKey: 'staff_id',
        as: 'staff'
      });

      StaffAssignedProperty.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });
    }
  }
  StaffAssignedProperty.init({
    staff_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    property_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    }
  }, {
    sequelize,
    modelName: 'StaffAssignedProperty',
    tableName: 'staff_assigned_properties',
  });
  return StaffAssignedProperty;
};