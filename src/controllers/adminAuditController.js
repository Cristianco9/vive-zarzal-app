import { AuditLog, User } from '../db/models/index.js';
import { AUDIT_ACTION_LABELS } from '../utils/audit.js';

const PAGE_SIZE = 25;

export const listAuditLogs = async (req, res) => {
  const requestedAction = String(req.query.action || '').trim();
  const validAction = Object.hasOwn(AUDIT_ACTION_LABELS, requestedAction)
    ? requestedAction
    : '';

  const requestedPage = Number.parseInt(String(req.query.page || '1'), 10);
  const currentPage =
    Number.isInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;

  const where = validAction ? { action: validAction } : {};

  const { count, rows } = await AuditLog.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'actor',
        attributes: ['id', 'firstName', 'lastName', 'username'],
        required: false,
      },
    ],
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: PAGE_SIZE,
    offset: (currentPage - 1) * PAGE_SIZE,
  });

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return res.render('admin/audit', {
    title: 'Auditoría de acciones',
    logs: rows.map((row) => row.get({ plain: true })),
    actionLabels: AUDIT_ACTION_LABELS,
    selectedAction: validAction,
    totalCount: count,
    pagination: {
      currentPage,
      totalPages,
      hasPrev: currentPage > 1,
      hasNext: currentPage < totalPages,
      prevPage: currentPage - 1,
      nextPage: currentPage + 1,
    },
  });
};