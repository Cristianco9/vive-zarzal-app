import crypto from 'crypto';
import { config } from '../config/config.js';

export const CSRF_COOKIE = 'csrf';
export const CSRF_FIELD = '_csrf';
export const CSRF_HEADER = 'x-csrf-token';

const SECRET_FORMAT = /^[A-Za-z0-9_-]{16,128}$/;

export const isValidSecret = (value) =>
  typeof value === 'string' && SECRET_FORMAT.test(value);

export const generateSecret = () => crypto.randomBytes(32).toString('hex');

// Token = HMAC del valor de la cookie con la clave del servidor. Quien no
// conozca la clave no puede calcular el token aunque pueda plantar una cookie.
export const csrfTokenFor = (secret) =>
  crypto
    .createHmac('sha256', config.jwtSecretKey)
    .update(`csrf:${secret}`)
    .digest('hex');

export const isValidToken = (secret, token) => {
  if (!isValidSecret(secret) || typeof token !== 'string') {
    return false;
  }

  const expected = Buffer.from(csrfTokenFor(secret));
  const received = Buffer.from(token);

  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
};
