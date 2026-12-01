'use strict';
const {
  Model
} = require('sequelize');
const { PROPERTY_MEDIA_TYPES } = require('../constants');
module.exports = (sequelize, DataTypes) => {
  class PropertyMedia extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      PropertyMedia.belongsTo(models.Property, {
        foreignKey: 'property_id',
        as: 'property'
      });
    }
  }
  PropertyMedia.init({
    property_id:{
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    media_type: {
      type: DataTypes.ENUM(...Object.values(PROPERTY_MEDIA_TYPES)),
      allowNull: false
    },
    file_url: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    display_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
  }, {
    sequelize,
    modelName: 'PropertyMedia',
    tableName: 'property_media',
    underscored: true
  });
  return PropertyMedia;
};