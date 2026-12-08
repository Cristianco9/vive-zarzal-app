import { QueryTypes } from 'sequelize';
import { sequelize } from '../libraries/DBConnection.js';

export const WEEKS_SHOWN = 8;
export const ACTIVITY_LIMIT = 10;

const query = (sql, replacements = {}) =>
  sequelize.query(sql, { type: QueryTypes.SELECT, replacements });

const toNumber = (value) => Number(value) || 0;

// Solo se cuentan publicaciones visibles (is_hidden = false): las retiradas
// por moderación no aparecen en el foro, así que tampoco en las métricas.
const loadTotals = async () => {
  const [users] = await query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS last_week
    FROM users
  `);
  const [publications] = await query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS last_week
    FROM publications
    WHERE is_hidden = false
  `);
  const [reports] = await query(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
      COUNT(*)::int AS total
    FROM reports
  `);

  return {
    users: {
      total: toNumber(users.total),
      lastWeek: toNumber(users.last_week),
    },
    publications: {
      total: toNumber(publications.total),
      lastWeek: toNumber(publications.last_week),
    },
    reports: {
      pending: toNumber(reports.pending),
      total: toNumber(reports.total),
    },
  };
};

// Todas las categorías, incluso las que no tienen publicaciones (con 0).
const loadByCategory = async () => {
  const rows = await query(`
    SELECT c.id, c.name, c.slug, COUNT(p.id)::int AS total
    FROM categories c
    LEFT JOIN publications p
      ON p.category_id = c.id AND p.is_hidden = false
    GROUP BY c.id, c.name, c.slug
    ORDER BY total DESC, c.name ASC
  `);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    total: toNumber(row.total),
  }));
};

// Últimas WEEKS_SHOWN semanas (lunes a domingo), incluida la actual, con 0 en
// las semanas sin publicaciones para que la gráfica no tenga huecos.
const loadByWeek = async () => {
  const rows = await query(
    `
    SELECT to_char(w.week, 'YYYY-MM-DD') AS week_start, COUNT(p.id)::int AS total
    FROM generate_series(
      date_trunc('week', now()) - (:back * interval '1 week'),
      date_trunc('week', now()),
      interval '1 week'
    ) AS w(week)
    LEFT JOIN publications p
      ON p.created_at >= w.week
     AND p.created_at < w.week + interval '1 week'
     AND p.is_hidden = false
    GROUP BY w.week
    ORDER BY w.week ASC
  `,
    { back: WEEKS_SHOWN - 1 }
  );

  return rows.map((row) => ({
    weekStart: row.week_start,
    total: toNumber(row.total),
  }));
};

// Mezcla los últimos eventos de varias tablas y se queda con los más nuevos.
const loadRecentActivity = async () => {
  const rows = await query(
    `
    SELECT * FROM (
      (SELECT 'publication' AS kind, p.created_at AS at,
              u.username AS actor, p.title AS detail, p.id AS ref_id
         FROM publications p JOIN users u ON u.id = p.user_id
        WHERE p.is_hidden = false
        ORDER BY p.created_at DESC LIMIT :limit)
      UNION ALL
      (SELECT 'comment', c.created_at, u.username, p.title, p.id
         FROM comments c
         JOIN users u ON u.id = c.user_id
         JOIN publications p ON p.id = c.publication_id
        WHERE c.is_hidden = false
        ORDER BY c.created_at DESC LIMIT :limit)
      UNION ALL
      (SELECT 'user', u.created_at, u.username, NULL, u.id
         FROM users u
        ORDER BY u.created_at DESC LIMIT :limit)
      UNION ALL
      (SELECT 'report', r.created_at, u.username, r.reason, r.id
         FROM reports r JOIN users u ON u.id = r.reporter_id
        ORDER BY r.created_at DESC LIMIT :limit)
    ) AS events
    ORDER BY at DESC
    LIMIT :limit
  `,
    { limit: ACTIVITY_LIMIT }
  );

  return rows.map((row) => ({
    kind: row.kind,
    at: row.at,
    actor: row.actor,
    detail: row.detail,
    refId: row.ref_id,
  }));
};

export const getMetrics = async () => {
  const [totals, byCategory, byWeek, activity] = await Promise.all([
    loadTotals(),
    loadByCategory(),
    loadByWeek(),
    loadRecentActivity(),
  ]);

  return { totals, byCategory, byWeek, activity };
};
