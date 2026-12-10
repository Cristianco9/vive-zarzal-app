import { Op } from 'sequelize';

export const MAX_SEARCH_LENGTH = 100;

export const parseSearchQuery = (raw) => {
  const value = Array.isArray(raw) ? raw[0] : raw;

  if (typeof value !== 'string') {
    return '';
  }

  return value.trim().slice(0, MAX_SEARCH_LENGTH);
};

export const escapeLikePattern = (value) =>
  value.replace(/[\\%_]/g, '\\$&');

export const buildPublicationSearchWhere = (rawQuery) => {
  const query = parseSearchQuery(rawQuery);

  if (!query) {
    return { query: '', condition: null };
  }

  const pattern = `%${escapeLikePattern(query)}%`;

  return {
    query,
    condition: {
      [Op.or]: [
        { title: { [Op.iLike]: pattern } },
        { description: { [Op.iLike]: pattern } },
        { ingredients: { [Op.iLike]: pattern } },
      ],
    },
  };
};
