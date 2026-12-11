import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  Category,
  Notification,
  Publication,
  User,
} from '../src/db/models/index.js';
import { csrfHeaders } from './helpers/csrf.js';

let server;
let baseUrl;
let userA;
let userB;
let publication;
let clientA;
let clientB;

const suffix = Date.now().toString().slice(-9);
const accountA = {
  firstName: 'Ana',
  lastName: 'Notifica',
  username: `nota${suffix}`,
  email: `nota${suffix}@example.com`,
  password: 'password123',
};
const accountB = {
  firstName: 'Beto',
  lastName: 'Notifica',
  username: `notb${suffix}`,
  email: `notb${suffix}@example.com`,
  password: 'password123',
};

const createClient = () => {
  let cookie = '';

  return {
    async form(path, data = {}) {
      const headers = new Headers({
        'content-type': 'application/x-www-form-urlencoded',
      });

      const csrf = csrfHeaders(cookie);
      headers.set('cookie', csrf.cookie);
      headers.set('x-csrf-token', csrf['x-csrf-token']);

      const response = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers,
        body: new URLSearchParams(data).toString(),
        redirect: 'manual',
      });

      const authCookie = (response.headers.getSetCookie?.() || []).find(
        (item) => item.startsWith('authentication=')
      );

      if (authCookie) {
        cookie = authCookie.split(';')[0];
      }

      return response;
    },
  };
};

const countNotifications = (where) => Notification.count({ where });

before(async () => {
  await sequelize.authenticate();

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const category = await Category.findOne({ order: [['id', 'ASC']] });
  assert.ok(
    category,
    'No hay categorías. Ejecuta "npm run migrations:run" y "npm run seeds:run".'
  );

  clientA = createClient();
  clientB = createClient();

  for (const account of [accountA, accountB]) {
    await createClient().form('/register', {
      ...account,
      confirmPassword: account.password,
    });
  }

  const loginA = await clientA.form('/login', {
    identifier: accountA.username,
    password: accountA.password,
  });
  const loginB = await clientB.form('/login', {
    identifier: accountB.username,
    password: accountB.password,
  });
  assert.equal(loginA.status, 302);
  assert.equal(loginB.status, 302);

  userA = await User.findOne({ where: { username: accountA.username } });
  userB = await User.findOne({ where: { username: accountB.username } });
  assert.ok(userA && userB, 'No se crearon los usuarios de prueba.');

  publication = await Publication.create({
    userId: userA.id,
    categoryId: category.id,
    type: 'dish',
    title: 'Plato de prueba para notificaciones',
    description: 'Descripción suficientemente larga para la prueba.',
  });
});

after(async () => {
  const users = await User.findAll({
    where: { username: [accountA.username, accountB.username] },
  });
  const ids = users.map((user) => user.id);

  await Notification.destroy({ where: { userId: ids } });
  await Notification.destroy({ where: { actorId: ids } });
  await User.destroy({ where: { id: ids } });

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

// Las pruebas de cada bloque dependen del orden: crear -> repetir.

test('me gusta: crea la notificación para el autor', async () => {
  const response = await clientB.form(`/publications/${publication.id}/like`);
  assert.equal(response.status, 302);

  const notification = await Notification.findOne({
    where: { userId: userA.id, actorId: userB.id, type: 'like' },
  });

  assert.ok(notification);
  assert.equal(notification.relatedPublicationId, publication.id);
  assert.equal(notification.title, 'Nuevo me gusta');
  assert.match(notification.message, new RegExp(accountB.username));
  assert.equal(notification.isRead, false);
});

test('me gusta: quitarlo no crea otra notificación', async () => {
  const response = await clientB.form(`/publications/${publication.id}/like`);
  assert.equal(response.status, 302);

  assert.equal(
    await countNotifications({
      userId: userA.id,
      actorId: userB.id,
      type: 'like',
      relatedPublicationId: publication.id,
    }),
    1
  );
});

test('me gusta: volver a darlo no duplica la notificación', async () => {
  const response = await clientB.form(`/publications/${publication.id}/like`);
  assert.equal(response.status, 302);

  assert.equal(
    await countNotifications({
      userId: userA.id,
      actorId: userB.id,
      type: 'like',
      relatedPublicationId: publication.id,
    }),
    1
  );
});

test('comentario: crea la notificación para el autor', async () => {
  const response = await clientB.form(
    `/publications/${publication.id}/comments`,
    { content: 'Se ve muy buena esta receta, gracias por compartirla.' }
  );
  assert.equal(response.status, 302);

  const notification = await Notification.findOne({
    where: { userId: userA.id, actorId: userB.id, type: 'comment' },
  });

  assert.ok(notification);
  assert.equal(notification.relatedPublicationId, publication.id);
  assert.equal(notification.title, 'Nuevo comentario');
  assert.match(notification.message, new RegExp(accountB.username));
});

test('calificación: crea la notificación para el autor', async () => {
  const response = await clientB.form(
    `/publications/${publication.id}/rating`,
    { score: '5' }
  );
  assert.equal(response.status, 302);

  const notification = await Notification.findOne({
    where: { userId: userA.id, actorId: userB.id, type: 'rating' },
  });

  assert.ok(notification);
  assert.equal(notification.relatedPublicationId, publication.id);
  assert.equal(notification.title, 'Nueva calificación');
  assert.match(notification.message, /5/);
});

test('calificación: cambiar la nota no crea otra notificación', async () => {
  const response = await clientB.form(
    `/publications/${publication.id}/rating`,
    { score: '4' }
  );
  assert.equal(response.status, 302);

  assert.equal(
    await countNotifications({
      userId: userA.id,
      actorId: userB.id,
      type: 'rating',
      relatedPublicationId: publication.id,
    }),
    1
  );
});

test('contenido propio: me gusta, comentario y calificación no notifican', async () => {
  const like = await clientA.form(`/publications/${publication.id}/like`);
  const comment = await clientA.form(
    `/publications/${publication.id}/comments`,
    { content: 'Comentario del autor sobre su propia publicación.' }
  );
  const rating = await clientA.form(`/publications/${publication.id}/rating`, {
    score: '5',
  });

  // Que las tres acciones respondan 302 evita que una ruta equivocada
  // (404) haga pasar la prueba sin comprobar nada.
  assert.equal(like.status, 302);
  assert.equal(comment.status, 302);
  assert.equal(rating.status, 302);

  assert.equal(await countNotifications({ actorId: userA.id }), 0);
  assert.equal(await countNotifications({ userId: userB.id }), 0);
});