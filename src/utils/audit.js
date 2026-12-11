import { AuditLog } from '../db/models/index.js';

export const AUDIT_ACTIONS = {
  ROLE_ASSIGNED: 'role.assigned',
  ROLE_REMOVED: 'role.removed',
  DOCUMENT_VERIFIED: 'document.verified',
  DOCUMENT_REVOKED: 'document.revoked',
  REPORT_APPROVED: 'report.approved',
  REPORT_DISMISSED: 'report.dismissed',
};

export const AUDIT_ACTION_LABELS = {
  'role.assigned': 'Rol asignado',
  'role.removed': 'Rol retirado',
  'document.verified': 'Documento verificado',
  'document.revoked': 'Verificación revocada',
  'report.approved': 'Reporte aprobado',
  'report.dismissed': 'Reporte descartado',
};

export const logAudit = async (
  { actor, action, targetType, targetId = null, targetLabel, details = null },
  options = {},
) => {
  if (!actor) {
    return null;
  }

  return AuditLog.create(
    {
      actorId: actor.id ?? null,
      actorUsername: actor.username || `usuario_${actor.id}`,
      action,
      targetType,
      targetId,
      targetLabel,
      details,
    },
    options,
  );
};