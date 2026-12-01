'use strict';
const {
  Model
} = require('sequelize');
const { PROPERTY_DOCUMENT_TYPES, STATUS } = require('../constants');
module.exports = (sequelize, DataTypes) => {
  class PropertyDocument extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      PropertyDocument.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });
    }
  }
  PropertyDocument.init({
    property_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    document_type: {
      type: DataTypes.ENUM(...Object.values(PROPERTY_DOCUMENT_TYPES)),
      allowNull: false
    },
    file_url: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    verification_status: {
      type: DataTypes.ENUM(...Object.values(STATUS)),
      allowNull: false,
      defaultValue: STATUS.PENDING
    },
    rejection_reason: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'PropertyDocument',
    tableName: 'property_documents',
    underscored: true
  });
  return PropertyDocument;
};