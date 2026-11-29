import { Notification } from '../db/models/index.js';

export const NOTIFICATION_TYPES = Object.freeze({
  LIKE: 'like',
  COMMENT: 'comment',
  RATING: 'rating',
});

const TEMPLATES = {
  [NOTIFICATION_TYPES.LIKE]: ({ actorName }) => ({
    title: 'Nuevo me gusta',
    message: `${actorName} le dio me gusta a tu publicación.`,
  }),
  [NOTIFICATION_TYPES.COMMENT]: ({ actorName }) => ({
    title: 'Nuevo comentario',
    message: `${actorName} comentó tu publicación.`,
  }),
  [NOTIFICATION_TYPES.RATING]: ({ actorName, score }) => ({
    title: 'Nueva calificación',
    message: `${actorName} calificó tu publicación con ${score}.`,
  }),
};

const getActorName = (actor) =>
  actor.username || actor.firstName || 'Alguien';

export const notifyInteraction = async ({ type, actor, publication, score }) => {
  const buildTemplate = TEMPLATES[type];

  if (!buildTemplate) {
    throw new Error(`Tipo de notificación no soportado: ${type}`);
  }

  // Regla: no notificar acciones sobre contenido propio.
  if (publication.userId === actor.id) {
    return null;
  }

  const where = {
    userId: publication.userId,
    actorId: actor.id,
    type,
    relatedPublicationId: publication.id,
  };

  // Regla: al alternar un me gusta, solo hay una notificación por
  // (autor, quien dio like, publicación). Quitar el like no la borra
  // ni crea otra, y volver a darlo tampoco duplica.
  if (type === NOTIFICATION_TYPES.LIKE) {
    const existing = await Notification.findOne({ where });

    if (existing) {
      return null;
    }
  }

  const { title, message } = buildTemplate({
    actorName: getActorName(actor),
    score,
  });

  return Notification.create({ ...where, title, message });
};

// Un fallo al notificar nunca debe romper la acción principal.
export const safeNotify = async (payload) => {
  try {
    return await notifyInteraction(payload);
  } catch (error) {
    console.error('No se pudo crear la notificación:', error);
    return null;
  }
};