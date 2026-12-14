import { DataTypes } from 'sequelize';
import { sequelize } from '../../libraries/DBConnection.js';

export const EmailVerificationToken = sequelize.define(
  'EmailVerificationToken',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    tokenHash: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      field: 'token_hash',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'expires_at',
    },
    usedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'used_at',
    },
  },
  {
    tableName: 'email_verification_tokens',
    modelName: 'EmailVerificationToken',
    underscored: true,
    timestamps: true,
    indexes: [{ fields: ['user_id'] }],
  },
);