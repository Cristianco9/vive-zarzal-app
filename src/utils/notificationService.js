import { Op } from 'sequelize';
import {
  Notification,
  NotificationPreference,
  User,
} from '../db/models/index.js';
import { sendMail } from './mailer.js';
import { generateUnsubscribeToken } from '../db/models/notificationPreference.js';

export const NOTIFICATION_TYPES = Object.freeze({
  LIKE: 'like',
  COMMENT: 'comment',
  RATING: 'rating',
});

const TYPE_PREFERENCE_FIELD = {
  [NOTIFICATION_TYPES.LIKE]: 'notifyLikes',
  [NOTIFICATION_TYPES.COMMENT]: 'notifyComments',
  [NOTIFICATION_TYPES.RATING]: 'notifyRatings',
};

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

const appBaseUrl = () =>
  (process.env.APP_URL || 'http://localhost:3377').replace(/\/+$/, '');

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', String.fromCharCode(38) + 'amp;')
    .replaceAll('<', String.fromCharCode(38) + 'lt;')
    .replaceAll('>', String.fromCharCode(38) + 'gt;')
    .replaceAll('"', String.fromCharCode(38) + 'quot;')
    .replaceAll("'", String.fromCharCode(38) + '#39;');

export const getOrCreateNotificationPreference = async (userId) => {
  const [preference] = await NotificationPreference.findOrCreate({
    where: { userId },
    defaults: {
      userId,
      emailEnabled: false,
      notifyLikes: true,
      notifyComments: true,
      notifyRatings: true,
      minIntervalMinutes: 15,
      unsubscribeToken: generateUnsubscribeToken(),
    },
  });

  return preference;
};

export const shouldSendEmailNotification = ({
  preference,
  type,
  now = new Date(),
}) => {
  if (!preference || !preference.emailEnabled) {
    return { allowed: false, reason: 'disabled' };
  }

  const field = TYPE_PREFERENCE_FIELD[type];
  if (field && !preference[field]) {
    return { allowed: false, reason: 'type_disabled' };
  }

  const intervalMinutes = Number(preference.minIntervalMinutes ?? 15);
  if (intervalMinutes > 0 && preference.lastEmailSentAt) {
    const elapsedMs = now.getTime() - new Date(preference.lastEmailSentAt).getTime();
    if (elapsedMs < intervalMinutes * 60 * 1000) {
      return { allowed: false, reason: 'rate_limited' };
    }
  }

  return { allowed: true };
};

export const buildNotificationEmail = ({
  recipient,
  title,
  message,
  publication,
  unsubscribeToken,
}) => {
  const base = appBaseUrl();
  const publicationUrl = `${base}/publications/${publication.id}`;
  const settingsUrl = `${base}/profile/edit#notificaciones`;
  const unsubscribeUrl = `${base}/notifications/unsubscribe/${encodeURIComponent(unsubscribeToken)}`;

  const greetingName = recipient.firstName || recipient.username || 'usuario';
  const pubTitle = publication.title ? ` "${publication.title}"` : '';

  const subject = `[Vive Zarzal] ${title}`;
  const text = [
    `Hola ${greetingName},`,
    '',
    `${message}${pubTitle ? ` (${publication.title})` : ''}`,
    `Ver publicación: ${publicationUrl}`,
    '',
    `Gestionar preferencias: ${settingsUrl}`,
    `Darse de baja de correos de notificación: ${unsubscribeUrl}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #2b211a; max-width: 560px; margin: 0 auto; line-height: 1.5;">
      <h2 style="margin: 0 0 12px; color: #b84a27;">${escapeHtml(title)}</h2>
      <p>Hola <strong>${escapeHtml(greetingName)}</strong>,</p>
      <p>${escapeHtml(message)}${pubTitle ? ` (<strong>${escapeHtml(publication.title)}</strong>)` : ''}</p>
      <p style="margin: 20px 0;">
        <a href="${publicationUrl}" style="display: inline-block; padding: 10px 18px; background: #b84a27; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">
          Ver publicación
        </a>
      </p>
      <hr style="border: 0; border-top: 1px solid #e6ddd3; margin: 24px 0 14px;">
      <p style="font-size: 12px; color: #6b5e54; margin: 0;">
        Recibiste este mensaje porque activaste las notificaciones por correo en Vive Zarzal.
        <a href="${settingsUrl}" style="color: #b84a27;">Editar preferencias</a> ·
        <a href="${unsubscribeUrl}" style="color: #b84a27;">Darse de baja</a>
      </p>
    </div>
  `.trim();

  return {
    to: recipient.email,
    subject,
    text,
    html,
    unsubscribeUrl,
    publicationUrl,
  };
};

export const maybeSendNotificationEmail = async ({
  recipientId,
  type,
  title,
  message,
  publication,
  now = new Date(),
}) => {
  const preference = await NotificationPreference.findOne({
    where: { userId: recipientId },
  });

  const decision = shouldSendEmailNotification({ preference, type, now });
  if (!decision.allowed) {
    return { sent: false, reason: decision.reason };
  }

  const recipient = await User.findByPk(recipientId, {
    attributes: ['id', 'firstName', 'username', 'email'],
  });

  if (!recipient?.email) {
    return { sent: false, reason: 'missing_email' };
  }

  const intervalMinutes = Number(preference.minIntervalMinutes ?? 15);
  const cutoff = new Date(now.getTime() - intervalMinutes * 60 * 1000);
  const whereSlot =
    intervalMinutes > 0
      ? {
          id: preference.id,
          emailEnabled: true,
          [Op.or]: [
            { lastEmailSentAt: null },
            { lastEmailSentAt: { [Op.lte]: cutoff } },
          ],
        }
      : { id: preference.id, emailEnabled: true };

  const [claimed] = await NotificationPreference.update(
    { lastEmailSentAt: now },
    { where: whereSlot }
  );

  if (!claimed) {
    return { sent: false, reason: 'rate_limited' };
  }

  const mail = buildNotificationEmail({
    recipient,
    title,
    message,
    publication,
    unsubscribeToken: preference.unsubscribeToken,
  });

  await sendMail({
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  return { sent: true, unsubscribeUrl: mail.unsubscribeUrl };
};

export const notifyInteraction = async ({ type, actor, publication, score }) => {
  const buildTemplate = TEMPLATES[type];

  if (!buildTemplate) {
    throw new Error(`Tipo de notificación no soportado: ${type}`);
  }

  if (publication.userId === actor.id) {
    return null;
  }

  const where = {
    userId: publication.userId,
    actorId: actor.id,
    type,
    relatedPublicationId: publication.id,
  };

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

  const notification = await Notification.create({ ...where, title, message });

  try {
    await maybeSendNotificationEmail({
      recipientId: publication.userId,
      type,
      title,
      message,
      publication,
    });
  } catch (error) {
    console.error('No se pudo enviar la notificación por correo:', error);
  }

  return notification;
};

export const safeNotify = async (payload) => {
  try {
    return await notifyInteraction(payload);
  } catch (error) {
    console.error('No se pudo crear la notificación:', error);
    return null;
  }
};
