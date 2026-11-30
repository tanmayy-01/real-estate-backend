'use strict';
const {
  Model
} = require('sequelize');
const { OTP_PURPOSES } = require('../constants');

module.exports = (sequelize, DataTypes) => {
  class Otp extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Otp.init({
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    otp_hash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    purpose: {
      type: DataTypes.ENUM(...Object.values(OTP_PURPOSES)),
      allowNull: false,
      defaultValue: OTP_PURPOSES.EMAIL_VERIFICATION
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    is_used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
  }, {
    sequelize,
    modelName: 'Otp',
    tableName: 'otps',
    underscored: true
  });
  return Otp;
};