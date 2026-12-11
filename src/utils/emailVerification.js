import crypto from 'node:crypto';
import { Op } from 'sequelize';
import { EmailVerificationToken } from '../db/models/index.js';

const TTL_HOURS = 24;

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

// Crea un token nuevo y borra los anteriores sin usar del usuario
export const createVerificationToken = async (userId) => {
  await EmailVerificationToken.destroy({ where: { userId, usedAt: null } });

  const token = crypto.randomBytes(32).toString('hex');
  await EmailVerificationToken.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + TTL_HOURS * 60 * 60 * 1000),
  });

  return token;
};

// Devuelve el registro solo si no está usado ni vencido
export const findValidVerificationToken = (token) =>
  EmailVerificationToken.findOne({
    where: {
      tokenHash: hashToken(String(token || '')),
      usedAt: null,
      expiresAt: { [Op.gt]: new Date() },
    },
  });

export const markVerificationTokenUsed = (record) =>
  record.update({ usedAt: new Date() });