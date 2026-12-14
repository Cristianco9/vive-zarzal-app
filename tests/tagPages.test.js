import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import { Category, Tag, User } from '../src/db/models/index.js';
import { csrfHeaders } from './helpers/csrf.js';

let server;
let baseUrl;
let client;
let category;
let otherCategory;
let tags;
let user;

const suffix = Date.now().toString().slice(-9);
const account = {
  firstName: 'Tomas',
  lastName: 'Paginas',
  username: `tagpg${suffix}`,
  email: `tagpg${suffix}@example.com`,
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

const publicationFields = (title, categoryId) => ({
  type: 'dish',
  title,
  description: 'Una descripción suficientemente larga para pasar.',
  categoryId: String(categoryId),
});

before(async () => {
  await sequelize.authenticate();

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const categories = await Category.findAll({
    order: [['id', 'ASC']],
    limit: 2,
  });
  [category, otherCategory] = categories;
  tags = await Tag.findAll({ order: [['id', 'ASC']], limit: 3 });

  assert.ok(category && otherCategory, 'Faltan categorías. Ejecuta "npm run seeds:run".');
  assert.ok(tags.length >= 3, 'Faltan etiquetas. Ejecuta "npm run seeds:run".');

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

  const first = await client.publication(
    '/publications',
    publicationFields(`Pagina etiqueta uno ${suffix}`, category.id),
    [tags[0].id]
  );
  assert.equal(first.status, 302);

  const second = await client.publication(
    '/publications',
    publicationFields(`Pagina etiqueta dos ${suffix}`, otherCategory.id),
    [tags[0].id]
  );
  assert.equal(second.status, 302);
});

after(async () => {
  await User.destroy({ where: { username: account.username } });
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('páginas por etiqueta', async (t) => {
  await t.test('etiqueta existente lista solo sus publicaciones', async () => {
    const response = await client.get(`/tags/${tags[0].slug}`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.ok(html.includes(`#${tags[0].name}`));
    assert.ok(html.includes(`Pagina etiqueta uno ${suffix}`));
    assert.ok(html.includes(`Pagina etiqueta dos ${suffix}`));
  });

  await t.test('las publicaciones salen de la más nueva a la más antigua', async () => {
    const response = await client.get(`/tags/${tags[0].slug}`);
    const html = await response.text();

    const newer = html.indexOf(`Pagina etiqueta dos ${suffix}`);
    const older = html.indexOf(`Pagina etiqueta uno ${suffix}`);

    assert.ok(newer !== -1 && older !== -1);
    assert.ok(newer < older);
  });

  await t.test('etiqueta inexistente responde 404', async () => {
    const response = await client.get('/tags/etiqueta-que-no-existe');

    assert.equal(response.status, 404);
  });

  await t.test('etiqueta existente sin publicaciones muestra lista vacía', async () => {
    const response = await client.get(`/tags/${tags[2].slug}`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.ok(html.includes('No hay publicaciones con esta etiqueta'));
    assert.ok(!html.includes(`Pagina etiqueta uno ${suffix}`));
  });

  await t.test('combinar etiqueta y categoría filtra por ambas', async () => {
    const response = await client.get(
      `/tags/${tags[0].slug}?category=${category.slug}`
    );
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.ok(html.includes(`Pagina etiqueta uno ${suffix}`));
    assert.ok(!html.includes(`Pagina etiqueta dos ${suffix}`));
  });

  await t.test('categoría inexistente en la combinación responde 404', async () => {
    const response = await client.get(
      `/tags/${tags[0].slug}?category=categoria-que-no-existe`
    );

    assert.equal(response.status, 404);
  });
});