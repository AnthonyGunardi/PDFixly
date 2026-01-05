'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Font extends Model {
    static associate(models) {
      Font.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
      Font.belongsTo(models.User, { foreignKey: 'userId' });
    }
  }
  Font.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      originalName: { // Original filename
        type: DataTypes.STRING,
        allowNull: false,
      },
      storagePath: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      mimeType: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      tenantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Font',
    }
  );
  return Font;
};
