'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class FacilityCompanyProperty extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      FacilityCompanyProperty.belongsTo(models.FacilityCompany, {
        foreignKey: 'facility_company_id',
        as: 'facility_company'
      });
      
      FacilityCompanyProperty.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });
    }
  }
  FacilityCompanyProperty.init({
    facility_company_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    property_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    contract_start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    contract_end_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    terminated_at: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    }
  }, {
    sequelize,
    modelName: 'FacilityCompanyProperty',
    tableName: 'facility_company_properties',
  });
  return FacilityCompanyProperty;
};