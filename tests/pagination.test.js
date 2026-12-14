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
let tag;
let user;

const suffix = Date.now().toString().slice(-9);
const account = {
  firstName: 'Tomas',
  lastName: 'Paginacion',
  username: `pagfeed${suffix}`,
  email: `pagfeed${suffix}@example.com`,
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

const TOTAL = 14;
const LIMIT = 5;

const publicationFields = (title) => ({
  type: 'dish',
  title,
  description: 'Una descripción suficientemente larga para pasar.',
  categoryId: String(category.id),
});

const titleOf = (n) => `Paginado ${suffix} ${String(n).padStart(2, '0')}`;
const cardCount = (html) => (html.match(/class="publication-card"/g) || []).length;
const titlesIn = (html) => [
  ...new Set(
    [...html.matchAll(new RegExp(`Paginado ${suffix} (\\d{2})`, 'g'))].map((m) =>
      Number(m[1])
    )
  ),
];

before(async () => {
  await sequelize.authenticate();

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  category = await Category.create({
    name: `Pag cat ${suffix}`,
    slug: `pag-cat-${suffix}`,
  });
  tag = await Tag.create({ name: `Pag tag ${suffix}`, slug: `pag-tag-${suffix}` });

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

  for (let n = 1; n <= TOTAL; n += 1) {
    const created = await client.publication(
      '/publications',
      publicationFields(titleOf(n)),
      [tag.id]
    );
    assert.equal(created.status, 302);
  }
});

after(async () => {
  await User.destroy({ where: { username: account.username } });
  await Tag.destroy({ where: { id: tag.id } });
  await Category.destroy({ where: { id: category.id } });
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('paginación de listados', async (t) => {
  for (const [name, base] of [
    ['categoría', () => `/categories/${category.slug}`],
    ['etiqueta', () => `/tags/${tag.slug}`],
  ]) {
    await t.test(`${name}: divide en páginas con limit`, async () => {
      const first = await (await client.get(`${base()}?limit=${LIMIT}`)).text();
      const second = await (
        await client.get(`${base()}?limit=${LIMIT}&page=2`)
      ).text();
      const third = await (
        await client.get(`${base()}?limit=${LIMIT}&page=3`)
      ).text();

      assert.deepEqual(titlesIn(first), [14, 13, 12, 11, 10]);
      assert.deepEqual(titlesIn(second), [9, 8, 7, 6, 5]);
      assert.deepEqual(titlesIn(third), [4, 3, 2, 1]);
      assert.ok(first.includes(`${TOTAL} publicaciones`));
      assert.ok(first.includes('Página 1 de 3'));
      assert.ok(third.includes('Página 3 de 3'));
    });

    await t.test(`${name}: los controles conservan limit y apuntan a la página vecina`, async () => {
      const second = await (
        await client.get(`${base()}?limit=${LIMIT}&page=2`)
      ).text();

      assert.ok(second.includes(`href="${base()}?limit=${LIMIT}"`));
      assert.ok(second.includes(`href="${base()}?limit=${LIMIT}&amp;page=3"`));
    });

    await t.test(`${name}: sin parámetros usa el tamaño por defecto`, async () => {
      const html = await (await client.get(base())).text();

      assert.equal(cardCount(html), 12);
      assert.ok(html.includes('Página 1 de 2'));
    });

    await t.test(`${name}: page fuera de rango redirige a la última página sin 500`, async () => {
      const response = await client.get(`${base()}?limit=${LIMIT}&page=99`);

      assert.equal(response.status, 302);
      assert.equal(
        response.headers.get('location'),
        `${base()}?limit=${LIMIT}&page=3`
      );
    });
  }

  await t.test('valores inválidos de page y limit usan los valores por defecto', async () => {
    for (const query of [
      'page=abc',
      'page=0',
      'page=-3',
      'page=1.5',
      'limit=abc',
      'limit=0',
      'limit=-1',
      'page[]=2',
      'limit=',
    ]) {
      const response = await client.get(`/tags/${tag.slug}?${query}`);
      const html = await response.text();

      assert.equal(response.status, 200, query);
      assert.equal(cardCount(html), 12, query);
    }
  });

  await t.test('limit se recorta al máximo permitido', async () => {
    const response = await client.get(`/tags/${tag.slug}?limit=100000`);
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.equal(cardCount(html), TOTAL);
    assert.ok(!html.includes('class="pagination"'));
  });

  await t.test('etiqueta combinada con categoría conserva ?category al paginar', async () => {
    const first = await (
      await client.get(`/tags/${tag.slug}?category=${category.slug}&limit=${LIMIT}`)
    ).text();

    assert.deepEqual(titlesIn(first), [14, 13, 12, 11, 10]);
    assert.ok(
      first.includes(
        `href="/tags/${tag.slug}?category=${category.slug}&amp;limit=${LIMIT}&amp;page=2"`
      )
    );
  });

  await t.test('etiqueta sin publicaciones con page alto sigue mostrando lista vacía', async () => {
    const empty = await Tag.create({
      name: `Pag vacia ${suffix}`,
      slug: `pag-vacia-${suffix}`,
    });

    try {
      const response = await client.get(`/tags/${empty.slug}?page=5`);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('location'), `/tags/${empty.slug}`);

      const again = await client.get(`/tags/${empty.slug}`);
      assert.equal(again.status, 200);
      assert.ok((await again.text()).includes('No hay publicaciones con esta etiqueta'));
    } finally {
      await empty.destroy();
    }
  });

  await t.test('inicio pagina con limit y redirige si page está fuera de rango', async () => {
    const home = await client.get(`/?limit=${LIMIT}`);
    const html = await home.text();

    assert.equal(home.status, 200);
    assert.equal(cardCount(html), LIMIT);
    assert.ok(html.includes('class="pagination"'));
    assert.ok(html.includes(`href="/?limit=${LIMIT}&amp;page=2"`));

    const out = await client.get(`/?limit=${LIMIT}&page=999999`);
    assert.equal(out.status, 302);
    assert.match(out.headers.get('location'), /^\/\?limit=5&page=\d+$/);

    const followed = await client.get(out.headers.get('location'));
    assert.equal(followed.status, 200);
  });

  await t.test('páginas distintas no repiten publicaciones', async () => {
    const a = titlesIn(await (await client.get(`/tags/${tag.slug}?limit=${LIMIT}&page=1`)).text());
    const b = titlesIn(await (await client.get(`/tags/${tag.slug}?limit=${LIMIT}&page=2`)).text());

    assert.equal(new Set([...a, ...b]).size, a.length + b.length);
  });
});
