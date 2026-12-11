import fs from 'node:fs/promises';
import path from 'node:path';
import { DocumentType, User, UserDocument } from '../db/models/index.js';
import { SUPPORTS_DIR } from '../middlewares/uploadSupport.js';
import { AUDIT_ACTIONS, logAudit } from '../utils/audit.js';
import { formatDateOnly } from '../utils/documents.js';
import { httpError } from '../utils/httpError.js';

const FILTERS = {
  pending: { isVerified: false },
  verified: { isVerified: true },
  all: {},
};

const parseStatus = (value) => (FILTERS[value] ? value : 'pending');

const backToList = (res, status, type, message) =>
  res.redirect(
    `/admin/documents?status=${status}&${type}=${encodeURIComponent(message)}`
  );

const findDocument = async (id) => {
  if (!/^\d+$/.test(id)) {
    throw httpError(404, 'Documento no encontrado.');
  }

  const document = await UserDocument.findByPk(id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'username'],
      },
      {
        model: DocumentType,
        as: 'documentType',
        attributes: ['id', 'name', 'code'],
      },
    ],
  });

  if (!document) {
    throw httpError(404, 'Documento no encontrado.');
  }

  return document;
};

export const listDocuments = async (req, res) => {
  const status = parseStatus(req.query.status);

  const [documents, pending, verified] = await Promise.all([
    UserDocument.findAll({
      where: FILTERS[status],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'username'],
        },
        {
          model: DocumentType,
          as: 'documentType',
          attributes: ['id', 'name', 'code'],
        },
      ],
      order: [['createdAt', 'ASC']],
    }),
    UserDocument.count({ where: FILTERS.pending }),
    UserDocument.count({ where: FILTERS.verified }),
  ]);

  return res.render('admin/documents', {
    title: 'Verificación de documentos',
    status,
    counts: { pending, verified, all: pending + verified },
    // Quien verifica necesita ver el número completo para compararlo con el soporte.
    documents: documents.map((document) => ({
      id: document.id,
      userId: document.user.id,
      userName: `${document.user.firstName} ${document.user.lastName}`,
      username: document.user.username,
      typeName: document.documentType.name,
      documentNumber: document.documentNumber,
      issuedAt: formatDateOnly(document.issuedAt),
      expiresAt: formatDateOnly(document.expiresAt),
      isVerified: document.isVerified,
      verifiedAt: document.verifiedAt,
      hasSupport: Boolean(document.supportPath),
    })),
  });
};

export const verifyDocument = async (req, res) => {
  const status = parseStatus(req.body?.status);
  const document = await findDocument(req.params.id);

  if (document.isVerified) {
    return backToList(
      res,
      status,
      'success',
      'El documento ya estaba verificado. No se hizo ningún cambio.'
    );
  }

  if (!document.supportPath) {
    return backToList(
      res,
      status,
      'error',
      'No se puede verificar un documento sin soporte.'
    );
  }

  await document.update({ isVerified: true, verifiedAt: new Date() });

  const ownerLabel = document.user
    ? `@${document.user.username}`
    : `usuario #${document.userId}`;
  const typeLabel = document.documentType
    ? document.documentType.name
    : 'Documento';

  await logAudit({
    actor: req.currentUser,
    action: AUDIT_ACTIONS.DOCUMENT_VERIFIED,
    targetType: 'user_document',
    targetId: document.id,
    targetLabel: `${typeLabel} #${document.id} (${ownerLabel})`,
    details: `Verificado soporte de ${typeLabel} (#${document.id}) perteneciente a ${ownerLabel}.`,
  });

  return backToList(res, status, 'success', 'Documento verificado.');
};

export const revokeDocument = async (req, res) => {
  const status = parseStatus(req.body?.status);
  const document = await findDocument(req.params.id);

  if (!document.isVerified) {
    return backToList(res, status, 'error', 'El documento no está verificado.');
  }

  await document.update({ isVerified: false, verifiedAt: null });

  const ownerLabel = document.user
    ? `@${document.user.username}`
    : `usuario #${document.userId}`;
  const typeLabel = document.documentType
    ? document.documentType.name
    : 'Documento';

  await logAudit({
    actor: req.currentUser,
    action: AUDIT_ACTIONS.DOCUMENT_REVOKED,
    targetType: 'user_document',
    targetId: document.id,
    targetLabel: `${typeLabel} #${document.id} (${ownerLabel})`,
    details: `Revocada verificación de ${typeLabel} (#${document.id}) perteneciente a ${ownerLabel}.`,
  });

  return backToList(res, status, 'success', 'Verificación revocada.');
};

export const downloadSupport = async (req, res) => {
  const document = await findDocument(req.params.id);

  if (!document.supportPath) {
    throw httpError(404, 'Este documento no tiene soporte.');
  }

  const filePath = path.join(SUPPORTS_DIR, path.basename(document.supportPath));

  try {
    await fs.access(filePath);
  } catch {
    throw httpError(404, 'El archivo de soporte no se encuentra.');
  }

  return res.sendFile(filePath, {
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};