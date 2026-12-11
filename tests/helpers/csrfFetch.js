// Ayudante para pruebas: hace que todo fetch() que no sea GET/HEAD/OPTIONS
// lleve la cookie csrf y el token. Se activa con una sola línea al inicio de
// la prueba:   import './helpers/csrfFetch.js';
// Úsalo en pruebas con clientes propios; los que ya usan csrfHeaders no lo necesitan.
import { csrfHeaders } from './csrf.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const originalFetch = globalThis.fetch;

if (!originalFetch.csrfPatched) {
  const csrfFetch = (input, init = {}) => {
    const method = String(init.method || 'GET').toUpperCase();

    if (SAFE_METHODS.has(method) || input instanceof globalThis.Request) {
      return originalFetch(input, init);
    }

    const headers = new Headers(init.headers || {});
    const current = headers.get('cookie') || '';

    if (!/(^|;\s*)csrf=/.test(current)) {
      headers.set('cookie', csrfHeaders(current).cookie);
    }

    if (!headers.has('x-csrf-token')) {
      headers.set('x-csrf-token', csrfHeaders()['x-csrf-token']);
    }

    return originalFetch(input, { ...init, headers });
  };

  csrfFetch.csrfPatched = true;
  globalThis.fetch = csrfFetch;
}