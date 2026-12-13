import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import { Category, Publication, Tag, User } from '../src/db/models/index.js';
import { csrfHeaders } from './helpers/csrf.js';

let server;
let baseUrl;
let client;
let category;
let tags;
let user;

const suffix = Date.now().toString().slice(-9);
const account = {
  firstName: 'Tania',
  lastName: 'Etiquetas',
  username: `tags${suffix}`,
  email: `tags${suffix}@example.com`,
  password: 'password123',
};

const createClient = () => {
  let cookie = '';

  const send = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});

    const csrf = csrfHeaders(cookie);
    headers.set('cookie', csrf.cookie);
    headers.set('x-csrf-token', csrf['x-csrf-token']);

    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      redirect: 'manual',
    });

    const setCookies = response.headers.getSetCookie
      ? response.headers.getSetCookie()
      : [];
    const authCookie = setCookies.find((item) =>
      item.startsWith('authentication=')
    );

    if (authCookie) {
      cookie = authCookie.split(';')[0];
    }

    return response;
  };

  return {
    get: (path) => send(path),

    form: (path, data) =>
      send(path, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString(),
      }),

    publication(path, fields, tagIds = []) {
      const body = new FormData();

      Object.entries(fields).forEach(([key, value]) => {
        body.set(key, value);
      });
      tagIds.forEach((id) => {
        body.append('tagIds', String(id));
      });

      return send(path, { method: 'POST', body });
    },
  };
};

const location = (response) => response.headers.get('location') || '';

const publicationFields = (title) => ({
  type: 'dish',
  title,
  description: 'Una descripción suficientemente larga para pasar.',
  categoryId: String(category.id),
});

const tagIdsOf = async (publicationId) => {
  const publication = await Publication.findByPk(publicationId);
  const list = await publication.getTags({ attributes: ['id'] });
  return list.map((tag) => tag.id).sort((a, b) => a - b);
};

const countPublications = () =>
  Publication.count({ where: { userId: user.id } });

const sorted = (ids) => [...ids].sort((a, b) => a - b);

before(async () => {
  await sequelize.authenticate();

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  category = await Category.findOne({ order: [['id', 'ASC']] });
  tags = await Tag.findAll({ order: [['id', 'ASC']], limit: 7 });

  assert.ok(category, 'No hay categorías. Ejecuta "npm run seeds:run".');
  assert.ok(tags.length >= 6, 'Faltan etiquetas. Ejecuta "npm run seeds:run".');

  client = createClient();

  const register = await client.form('/register', {
    ...account,
    confirmPassword: account.password,
  });
  assert.equal(register.status, 302);

  const login = await client.form('/login', {
    identifier: account.username,
    password: account.password,
  });
  assert.equal(login.status, 302);

  user = await User.findOne({ where: { username: account.username } });
  assert.ok(user);
  await user.update({ emailVerifiedAt: new Date() });
});

after(async () => {
  await User.destroy({ where: { username: account.username } });
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('etiquetas en publicaciones', async (t) => {
  let publicationId;

  await t.test('crear una publicación con etiquetas', async () => {
    const chosen = [tags[0], tags[1]];
    const response = await client.publication(
      '/publications',
      publicationFields('Plato con etiquetas'),
      chosen.map((tag) => tag.id)
    );

    assert.equal(response.status, 302);
    publicationId = Number(location(response).match(/\/publications\/(\d+)/)[1]);

    assert.deepEqual(
      await tagIdsOf(publicationId),
      sorted(chosen.map((tag) => tag.id))
    );

    const detail = await client.get(`/publications/${publicationId}`);
    const html = await detail.text();
    assert.equal(detail.status, 200);
    assert.ok(html.includes(`#${tags[0].name}`));
    assert.ok(html.includes(`#${tags[1].name}`));
  });

  await t.test('editar quita y agrega etiquetas sin duplicados', async () => {
    const chosen = [tags[1], tags[2]];
    const response = await client.publication(
      `/publications/${publicationId}/edit`,
      publicationFields('Plato con etiquetas editado'),
      chosen.map((tag) => tag.id)
    );

    assert.equal(response.status, 302);

    const current = await tagIdsOf(publicationId);
    assert.deepEqual(current, sorted(chosen.map((tag) => tag.id)));
    assert.equal(current.length, 2);
    assert.ok(!current.includes(tags[0].id));
  });

  await t.test('rechazar más de 5 etiquetas', async () => {
    const before = await countPublications();
    const sixTags = tags.slice(0, 6).map((tag) => tag.id);

    const created = await client.publication(
      '/publications',
      publicationFields('Demasiadas etiquetas'),
      sixTags
    );
    assert.equal(created.status, 400);
    assert.equal(await countPublications(), before);

    const edited = await client.publication(
      `/publications/${publicationId}/edit`,
      publicationFields('Demasiadas etiquetas al editar'),
      sixTags
    );
    assert.equal(edited.status, 400);
    assert.deepEqual(
      await tagIdsOf(publicationId),
      sorted([tags[1].id, tags[2].id])
    );
  });

  await t.test('rechazar ids de etiquetas que no existen', async () => {
    const before = await countPublications();
    const invalid = [tags[0].id, 999999999];

    const created = await client.publication(
      '/publications',
      publicationFields('Etiqueta inexistente'),
      invalid
    );
    assert.equal(created.status, 400);
    assert.match(await created.text(), /etiquetas/);
    assert.equal(await countPublications(), before);

    const edited = await client.publication(
      `/publications/${publicationId}/edit`,
      publicationFields('Etiqueta inexistente al editar'),
      invalid
    );
    assert.equal(edited.status, 400);
    assert.deepEqual(
      await tagIdsOf(publicationId),
      sorted([tags[1].id, tags[2].id])
    );
  });
});