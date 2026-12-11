import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  Category,
  Notification,
  NotificationPreference,
  Publication,
  Role,
  User,
} from '../src/db/models/index.js';
import { setTransport } from '../src/utils/mailer.js';
import {
  NOTIFICATION_TYPES,
  getOrCreateNotificationPreference,
  notifyInteraction,
} from '../src/utils/notificationService.js';
import { signToken } from '../src/utils/auth.js';
import { csrfHeaders } from './helpers/csrf.js';

const suffix = Date.now().toString().slice(-9);
let server;
let baseUrl;
let author;
let actor;
let category;
let publication;
let authorCookie;
const sentEmails = [];

before(async () => {
  await sequelize.authenticate();
  const memberRole = await Role.findOne({ where: { slug: 'member' } });
  assert.ok(memberRole, 'No hay roles. Ejecuta "npm run seeds:run".');

  author = await User.create({
    firstName: 'Autor',
    lastName: 'Correo',
    username: `mail_author_${suffix}`,
    email: `mail_author_${suffix}@example.com`,
    password: 'no-se-usa-en-estas-pruebas',
  });
  await author.addRole(memberRole);
  authorCookie = `authentication=${signToken(author)}`;

  actor = await User.create({
    firstName: 'Actor',
    lastName: 'Correo',
    username: `mail_actor_${suffix}`,
    email: `mail_actor_${suffix}@example.com`,
    password: 'no-se-usa-en-estas-pruebas',
  });
  await actor.addRole(memberRole);

  category = await Category.create({
    name: `Mail cat ${suffix}`,
    slug: `mail-cat-${suffix}`,
  });

  publication = await Publication.create({
    userId: author.id,
    categoryId: category.id,
    type: 'dish',
    title: `Sancocho ${suffix}`,
    description: 'Receta tradicional para probar notificaciones por correo.',
  });

  setTransport({
    async sendMail(mail) {
      sentEmails.push(mail);
      return { messageId: `test-${sentEmails.length}` };
    },
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
  sentEmails.length = 0;
  await Notification.destroy({ where: { userId: author.id } });
  await NotificationPreference.destroy({ where: { userId: author.id } });
});

after(async () => {
  setTransport(null);

  if (author || actor) {
    const ids = [author?.id, actor?.id].filter(Boolean);
    await Notification.destroy({ where: { userId: ids } });
    await NotificationPreference.destroy({ where: { userId: ids } });
    await Publication.destroy({ where: { userId: ids } });
    await User.destroy({ where: { id: ids } });
  }
  if (category) {
    await Category.destroy({ where: { id: category.id } });
  }

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('no envía correo por defecto cuando el usuario no ha activado la opción', async () => {
  const notification = await notifyInteraction({
    type: NOTIFICATION_TYPES.COMMENT,
    actor,
    publication,
  });

  assert.ok(notification);
  assert.equal(sentEmails.length, 0);
});

test('envía correo cuando está habilitado y respeta preferencias por tipo de evento', async () => {
  const pref = await getOrCreateNotificationPreference(author.id);
  await pref.update({
    emailEnabled: true,
    notifyLikes: false,
    notifyComments: true,
    minIntervalMinutes: 0,
  });

  await notifyInteraction({
    type: NOTIFICATION_TYPES.LIKE,
    actor,
    publication,
  });
  assert.equal(sentEmails.length, 0);

  await notifyInteraction({
    type: NOTIFICATION_TYPES.COMMENT,
    actor,
    publication,
  });
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, author.email);
  assert.match(sentEmails[0].subject, /Nuevo comentario/);
  assert.ok(
    sentEmails[0].text.includes(`/notifications/unsubscribe/${pref.unsubscribeToken}`),
  );
  assert.ok(
    sentEmails[0].html.includes(`/notifications/unsubscribe/${pref.unsubscribeToken}`),
  );
});

test('respeta el límite de frecuencia entre correos', async () => {
  const pref = await getOrCreateNotificationPreference(author.id);
  await pref.update({
    emailEnabled: true,
    notifyComments: true,
    notifyRatings: true,
    minIntervalMinutes: 60,
  });

  await notifyInteraction({
    type: NOTIFICATION_TYPES.COMMENT,
    actor,
    publication,
  });
  assert.equal(sentEmails.length, 1);

  const secondNotification = await notifyInteraction({
    type: NOTIFICATION_TYPES.RATING,
    actor,
    publication,
    score: 5,
  });
  assert.ok(secondNotification);
  assert.equal(sentEmails.length, 1);
});

test('el enlace público de baja desactiva emailEnabled sin requerir sesión', async () => {
  const pref = await getOrCreateNotificationPreference(author.id);
  await pref.update({ emailEnabled: true, minIntervalMinutes: 0 });

  const badRes = await fetch(`${baseUrl}/notifications/unsubscribe/token-invalido`);
  assert.equal(badRes.status, 404);

  const okRes = await fetch(
    `${baseUrl}/notifications/unsubscribe/${pref.unsubscribeToken}`,
  );
  assert.equal(okRes.status, 200);
  const html = await okRes.text();
  assert.match(html, /Notificaciones por correo desactivadas/);

  await pref.reload();
  assert.equal(pref.emailEnabled, false);

  await notifyInteraction({
    type: NOTIFICATION_TYPES.COMMENT,
    actor,
    publication,
  });
  assert.equal(sentEmails.length, 0);
});

test('el formulario en /profile/notifications guarda las preferencias del usuario', async () => {
  const form = new URLSearchParams({
    emailEnabled: 'on',
    notifyComments: 'on',
    minIntervalMinutes: '60',
  });

  const res = await fetch(`${baseUrl}/profile/notifications`, {
    method: 'POST',
    headers: {
      cookie: authorCookie,
      ...csrfHeaders(authorCookie),
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
    redirect: 'manual',
  });

  assert.equal(res.status, 302);

  const pref = await NotificationPreference.findOne({
    where: { userId: author.id },
  });
  assert.ok(pref);
  assert.equal(pref.emailEnabled, true);
  assert.equal(pref.notifyLikes, false);
  assert.equal(pref.notifyComments, true);
  assert.equal(pref.notifyRatings, false);
  assert.equal(pref.minIntervalMinutes, 60);
});
