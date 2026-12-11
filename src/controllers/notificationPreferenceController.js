import { NotificationPreference, User } from '../db/models/index.js';
import { ALLOWED_EMAIL_INTERVALS } from '../db/models/notificationPreference.js';
import { getOrCreateNotificationPreference } from '../utils/notificationService.js';

export const EMAIL_INTERVAL_OPTIONS = [
  { value: 0, label: 'Inmediato (sin espera entre correos)' },
  { value: 15, label: 'Máximo 1 correo cada 15 minutos' },
  { value: 60, label: 'Máximo 1 correo por hora' },
  { value: 360, label: 'Máximo 1 correo cada 6 horas' },
  { value: 1440, label: 'Máximo 1 correo al día' },
];

const parseCheckbox = (value) => value === 'on' || value === 'true' || value === true;

export const updateNotificationPreferences = async (req, res) => {
  const preference = await getOrCreateNotificationPreference(req.currentUser.id);

  const emailEnabled = parseCheckbox(req.body.emailEnabled);
  const notifyLikes = parseCheckbox(req.body.notifyLikes);
  const notifyComments = parseCheckbox(req.body.notifyComments);
  const notifyRatings = parseCheckbox(req.body.notifyRatings);

  const parsedInterval = Number.parseInt(req.body.minIntervalMinutes, 10);
  const minIntervalMinutes = ALLOWED_EMAIL_INTERVALS.includes(parsedInterval)
    ? parsedInterval
    : preference.minIntervalMinutes;

  await preference.update({
    emailEnabled,
    notifyLikes,
    notifyComments,
    notifyRatings,
    minIntervalMinutes,
  });

  return res.redirect(
    `/profile/edit?success=${encodeURIComponent('Preferencias de notificación actualizadas.')}#notificaciones`
  );
};

export const unsubscribeByToken = async (req, res) => {
  const token = typeof req.params.token === 'string' ? req.params.token.trim() : '';

  const preference = token
    ? await NotificationPreference.findOne({
        where: { unsubscribeToken: token },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'firstName', 'username', 'email'],
          },
        ],
      })
    : null;

  if (!preference) {
    return res.status(404).render('unsubscribeResult', {
      title: 'Enlace de baja no válido',
      valid: false,
      recipient: null,
    });
  }

  if (preference.emailEnabled) {
    await preference.update({ emailEnabled: false });
  }

  return res.render('unsubscribeResult', {
    title: 'Suscripción cancelada',
    valid: true,
    recipient: preference.user,
  });
};
