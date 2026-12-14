"use strict";
const { Model } = require("sequelize");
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
module.exports = (sequelize, DataTypes) => {
  class Property extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Property.belongsTo(models.DeveloperProfile, {
        foreignKey: "developer_id",
        as: "developer",
      });

      if (models.FavoriteProperty) {
        Property.belongsToMany(models.BuyerProfile, {
          through: models.FavoriteProperty,
          foreignKey: 'property_id',
          otherKey: 'buyer_id',
          as: 'favoritedBy'
        });
      }

      Property.hasMany(models.PropertyConfiguration, {
        foreignKey: "property_id",
        as: "configurations",
      });

      Property.hasMany(models.PropertyMedia, {
        foreignKey: "property_id",
        as: "media",
      });

      Property.hasMany(models.PropertyDocument, {
        foreignKey: "property_id",
        as: "documents",
      });

      Property.belongsToMany(models.DeveloperStaff, {
        through: models.StaffAssignedProperty,
        foreignKey: 'property_id',
        otherKey: 'staff_id',
        as: 'assignedStaff',
      });

      Property.hasMany(models.FacilityCompanyProperty, {
        foreignKey: 'property_id',
        as: 'facilityCompanies'
      });
    }
  }
  Property.init(
    {
      developer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      property_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      property_type: {
        type: DataTypes.ENUM(...Object.values(PROPERTY_TYPES)),
        allowNull: false,
      },
      listing_purpose: {
        type: DataTypes.ENUM(...Object.values(PROPERTY_LISTING_PURPOSES)),
        allowNull: false,
      },
      listing_category: {
        type: DataTypes.ENUM(...Object.values(PROPERTY_LISTING_CATEGORIES)),
        allowNull: false,
      },
      property_status: {
        type: DataTypes.ENUM(...Object.values(PROPERTY_STATUS)),
        allowNull: false,
      },
      city: {
        type: DataTypes.ENUM(...Object.values(CITY)),
        allowNull: false,
      },
      state: {
        type: DataTypes.ENUM(...Object.values(STATE)),
        allowNull: false,
      },
      country: {
        type: DataTypes.ENUM(...Object.values(COUNTRY)),
        allowNull: false,
      },
      locality: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      postal_code: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
      },
      total_area: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      total_units: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      num_towers: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      num_floors: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      starting_price: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
      },
      year_built: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      builder_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      amenities: {
        type: DataTypes.ENUM(...Object.values(AMENITIES)),
        allowNull: false,
      },
      approval_status: {
        type: DataTypes.ENUM(...Object.values(STATUS)),
        allowNull: false,
        defaultValue: STATUS.PENDING,
      },
    },
    {
      sequelize,
      modelName: "Property",
      tableName: "properties",
      underscored: false,
    },
  );
  return Property;
};
