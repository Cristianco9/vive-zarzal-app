export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 50;

const toPositiveInt = (value) => {
  const text = Array.isArray(value) ? value[0] : value;

  if (typeof text !== 'string' || !/^\d+$/.test(text.trim())) {
    return null;
  }

  const number = Number.parseInt(text, 10);

  return Number.isSafeInteger(number) && number > 0 ? number : null;
};

// Lee page y limit del query string. Los valores inválidos (texto, negativos,
// cero, decimales) caen a los valores por defecto y limit nunca supera
// MAX_PAGE_SIZE, así que nunca se llega a la base de datos con datos raros.
export const parsePagination = (query = {}) => {
  const page = toPositiveInt(query.page) ?? 1;
  const limit = Math.min(
    toPositiveInt(query.limit) ?? DEFAULT_PAGE_SIZE,
    MAX_PAGE_SIZE
  );

  return { page, limit, offset: (page - 1) * limit };
};

export const buildPagination = ({ page, limit, total }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    page,
    limit,
    total,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
};

// Construye la URL de una página conservando el resto del query string
// (por ejemplo ?category= en /tags/:slug) y omitiendo los valores por defecto.
export const pageUrl = (basePath, query, page, limit) => {
  const params = new URLSearchParams();

  Object.entries(query || {}).forEach(([key, value]) => {
    if (key === 'page' || key === 'limit') {
      return;
    }

    const text = Array.isArray(value) ? value[0] : value;

    if (typeof text === 'string' && text !== '') {
      params.set(key, text);
    }
  });

  if (limit && limit !== DEFAULT_PAGE_SIZE) {
    params.set('limit', String(limit));
  }

  if (page > 1) {
    params.set('page', String(page));
  }

  const search = params.toString();

  return search ? `${basePath}?${search}` : basePath;
};
