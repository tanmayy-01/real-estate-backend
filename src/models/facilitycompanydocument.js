'use strict';
const {
  Model
} = require('sequelize');
const { FACILITY_COMPANIES_DOCUMENT_TYPES } = require('../constants');
module.exports = (sequelize, DataTypes) => {
  class FacilityCompanyDocument extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      FacilityCompanyDocument.belongsTo(models.FacilityCompany, {
        foreignKey: 'facility_company_id',
        as: 'facility_company'
      });
    }
  }
  FacilityCompanyDocument.init({
    facility_company_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    document_type: {
      type: DataTypes.ENUM(...Object.values(FACILITY_COMPANIES_DOCUMENT_TYPES)),
      allowNull: false
    },
    file_url: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    is_current: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'FacilityCompanyDocument',
    tableName: 'facility_company_documents',
  });
  return FacilityCompanyDocument;
};