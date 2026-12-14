'use strict';
const {
  Model
} = require('sequelize');
const { FACILITY_COMPANIES_STATUS } = require("../constants");
module.exports = (sequelize, DataTypes) => {
  class FacilityCompany extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      FacilityCompany.belongsTo(models.DeveloperProfile, {
        foreignKey: 'developer_id',
        as: 'developer'
      })

      FacilityCompany.hasMany(models.FacilityCompanyDocument, {
        foreignKey: 'facility_company_id',
        as: 'documents'
      })

      FacilityCompany.hasMany(models.FacilityCompanyProperty, {
        foreignKey: 'facility_company_id',
        as: 'properties'
      })
    }
  }
  FacilityCompany.init({
    developer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    company_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    registration_number: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contact_person: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    scope_of_work: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(FACILITY_COMPANIES_STATUS)),
      defaultValue: FACILITY_COMPANIES_STATUS.ACTIVE
    }
  }, {
    sequelize,
    modelName: 'FacilityCompany',
    tableName: 'facility_companies',
  });
  return FacilityCompany;
};