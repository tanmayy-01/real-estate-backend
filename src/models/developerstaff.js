'use strict';
const {
  Model
} = require('sequelize');
const { STAFF_ROLES, STAFF_STATUS } = require('../constants');
module.exports = (sequelize, DataTypes) => {
  class DeveloperStaff extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      DeveloperStaff.belongsTo(models.User, {
        foreignKey: 'staff_id',
        as: 'user'
      })

      DeveloperStaff.belongsTo(models.DeveloperProfile, {
        foreignKey: 'developer_id',
        as: 'developer'
      })

      DeveloperStaff.belongsToMany(models.StaffAssignedProperty, {
        through: models.StaffAssignedProperty,
        foreignKey: 'staff_id',
        otherKey: 'property_id',
        as: 'assignedProperties'
      });
    }
  }
  DeveloperStaff.init({
    staff_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    },
    developer_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    staff_role: {
      type: DataTypes.ENUM(...Object.values(STAFF_ROLES)),
      allowNull: false
    },
    can_manage_properties: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    can_manage_crm: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    can_track_payments: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    can_manage_marketing: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    can_manage_facility: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    status: {
      type: DataTypes.ENUM(...Object.values(STAFF_STATUS)),
      defaultValue: STAFF_STATUS.ACTIVE
    }
  }, {
    sequelize,
    modelName: 'DeveloperStaff',
    tableName: 'developer_staff',
  });
  return DeveloperStaff;
};