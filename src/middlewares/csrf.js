import { config } from '../config/config.js';
import { httpError } from '../utils/httpError.js';
import {
  CSRF_COOKIE,
  CSRF_FIELD,
  CSRF_HEADER,
  csrfTokenFor,
  generateSecret,
  isValidSecret,
  isValidToken,
} from '../utils/csrf.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const FAILURE_MESSAGE =
  'No se pudo verificar el formulario. Recarga la página e inténtalo de nuevo.';

const escapeAttribute = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// Protección CSRF por doble envío de cookie con token firmado:
// - Cada visitante recibe una cookie "csrf" (httpOnly, sameSite=lax).
// - Los formularios incluyen un token derivado de esa cookie con HMAC.
// - Toda petición que no sea GET/HEAD/OPTIONS debe traer el token y debe
//   coincidir con la cookie; si no, responde 403 antes de tocar nada más.
// El token llega en el campo _csrf del formulario, en el encabezado
// x-csrf-token o en ?_csrf= (necesario en los formularios multipart, porque
// su cuerpo aún no se ha leído cuando se hace esta comprobación).
export const csrfProtection = (req, res, next) => {
  let secret = req.cookies?.[CSRF_COOKIE];

  if (!isValidSecret(secret)) {
    secret = generateSecret();
    res.cookie(CSRF_COOKIE, secret, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.env === 'production',
      maxAge: COOKIE_MAX_AGE_MS,
      path: '/',
    });
  }

  const token = csrfTokenFor(secret);

  // Disponibles en todas las vistas EJS.
  res.locals.csrfToken = token;
  res.locals.csrfField = () =>
    `<input type="hidden" name="${CSRF_FIELD}" value="${escapeAttribute(token)}">`;
  // Para formularios multipart: action="<%= csrfUrl('/ruta') %>".
  res.locals.csrfUrl = (path) =>
    `${path}${path.includes('?') ? '&' : '?'}${CSRF_FIELD}=${token}`;

  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const received =
    req.get(CSRF_HEADER) || req.body?.[CSRF_FIELD] || req.query?.[CSRF_FIELD];

  if (!isValidToken(secret, received)) {
    return next(httpError(403, FAILURE_MESSAGE));
  }

  // Los esquemas de validación rechazan campos desconocidos: el token ya se
  // comprobó, así que no debe llegar a los controladores.
  if (req.body && CSRF_FIELD in req.body) {
    delete req.body[CSRF_FIELD];
  }

  return next();
};
