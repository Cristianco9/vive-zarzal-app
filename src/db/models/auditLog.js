import { DataTypes } from 'sequelize';
import { sequelize } from '../../libraries/DBConnection.js';

export const AuditLog = sequelize.define(
  'AuditLog',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    actorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'actor_id',
    },
    actorUsername: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'actor_username',
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    targetType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'target_type',
    },
    targetId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'target_id',
    },
    targetLabel: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'target_label',
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'audit_logs',
    modelName: 'AuditLog',
    underscored: true,
    timestamps: true,
    updatedAt: false,
    indexes: [
      { fields: ['created_at'] },
      { fields: ['action'] },
      { fields: ['actor_id'] },
    ],
  },
);