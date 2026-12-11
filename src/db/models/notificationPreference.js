import { DataTypes } from 'sequelize';
import { randomBytes } from 'node:crypto';
import { sequelize } from '../../libraries/DBConnection.js';

export const ALLOWED_EMAIL_INTERVALS = Object.freeze([0, 15, 60, 360, 1440]);

export const generateUnsubscribeToken = () => randomBytes(24).toString('hex');

export const NotificationPreference = sequelize.define(
  'NotificationPreference',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'user_id',
    },
    emailEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'email_enabled',
    },
    notifyLikes: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'notify_likes',
    },
    notifyComments: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'notify_comments',
    },
    notifyRatings: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'notify_ratings',
    },
    minIntervalMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 15,
      field: 'min_interval_minutes',
    },
    lastEmailSentAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'last_email_sent_at',
    },
    unsubscribeToken: {
      type: DataTypes.STRING(64),
      allowNull: false,
      unique: true,
      defaultValue: generateUnsubscribeToken,
      field: 'unsubscribe_token',
    },
  },
  {
    tableName: 'notification_preferences',
    modelName: 'NotificationPreference',
    underscored: true,
    timestamps: true,
  }
);
