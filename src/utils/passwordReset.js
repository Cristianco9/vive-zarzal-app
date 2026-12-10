import crypto from 'node:crypto';
import { Op } from 'sequelize';
import { PasswordResetToken } from '../db/models/index.js';

const TTL_MINUTES = Number(process.env.RESET_TOKEN_TTL_MINUTES || 60);

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

// Crea un token nuevo e invalida los anteriores sin usar del usuario.
// Devuelve el token en claro (solo se envía por correo, nunca se guarda).
export const createResetToken = async (userId) => {
  await PasswordResetToken.destroy({ where: { userId, usedAt: null } });

  const token = crypto.randomBytes(32).toString('hex');
  await PasswordResetToken.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + TTL_MINUTES * 60 * 1000),
  });

  return token;
};

// Devuelve el registro solo si no está usado ni vencido; si no, null.
export const findValidResetToken = (token) =>
  PasswordResetToken.findOne({
    where: {
      tokenHash: hashToken(String(token || '')),
      usedAt: null,
      expiresAt: { [Op.gt]: new Date() },
    },
  });

export const markResetTokenUsed = (record) =>
  record.update({ usedAt: new Date() });