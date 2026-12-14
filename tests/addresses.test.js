import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import { City, Role, User, UserAddress } from '../src/db/models/index.js';
import { signToken } from '../src/utils/auth.js';
import { csrfHeaders } from './helpers/csrf.js';

const suffix = Date.now().toString().slice(-9);

let server;
let baseUrl;
let city;
const users = {};
const cookies = {};

const location = (response) => response.headers.get('location') || '';

const get = (route, as) =>
  fetch(`${baseUrl}${route}`, {
    headers: as ? { cookie: cookies[as] } : {},
    redirect: 'manual',
  });

const post = (route, data = {}, as) =>
  fetch(`${baseUrl}${route}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      ...csrfHeaders(as ? cookies[as] : ''),
    },
    body: new URLSearchParams(data).toString(),
    redirect: 'manual',
  });

const valid = (label, extra = {}) => ({
  label,
  line1: 'Calle 1 # 2-3',
  cityId: String(city.id),
  ...extra,
});

const findByLabel = (label) =>
  UserAddress.findOne({ where: { userId: users.a.id, label } });

const primaries = async () =>
  UserAddress.findAll({ where: { userId: users.a.id, isPrimary: true } });

before(async () => {
  await sequelize.authenticate();

  city = await City.findOne({ order: [['id', 'ASC']] });
  const member = await Role.findOne({ where: { slug: 'member' } });
  assert.ok(
    city && member,
    'Faltan datos. Ejecuta "npm run migrations:run" y "npm run seeds:run".'
  );

  for (const name of ['a', 'b']) {
    const user = await User.create({
      firstName: 'Dir',
      lastName: name,
      username: `addr_${name}_${suffix}`,
      email: `addr_${name}_${suffix}@example.com`,
      password: 'no-se-usa-en-estas-pruebas',
    });
    await user.addRole(member);

    users[name] = user;
    cookies[name] = `authentication=${signToken(user)}`;
  }

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await User.destroy({
    where: { id: Object.values(users).map((user) => user.id) },
  });

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('direcciones de usuario', async (t) => {
  const casa = `Casa-${suffix}`;
  const trabajo = `Trabajo-${suffix}`;

  await t.test('sin sesión redirige al login', async () => {
    const response = await get('/profile/addresses');

    assert.equal(response.status, 302);
    assert.match(location(response), /^\/login\?next=/);
  });

  await t.test('la primera dirección queda como principal', async () => {
    const response = await post('/profile/addresses', valid(casa), 'a');

    assert.equal(response.status, 302);
    assert.match(location(response), /^\/profile\/addresses\?success=/);
    assert.equal((await findByLabel(casa)).isPrimary, true);
  });

  await t.test('marcar otra como principal desmarca la anterior', async () => {
    await post('/profile/addresses', valid(trabajo, { isPrimary: 'on' }), 'a');

    const current = await primaries();
    assert.equal(current.length, 1);
    assert.equal(current[0].label, trabajo);
  });

  await t.test('valida los campos obligatorios y la ciudad', async () => {
    const noLine = await post(
      '/profile/addresses',
      { label: 'Sin dirección', cityId: String(city.id) },
      'a'
    );
    assert.equal(noLine.status, 400);

    const badCity = await post(
      '/profile/addresses',
      valid('Ciudad falsa', { cityId: '999999999' }),
      'a'
    );
    assert.equal(badCity.status, 400);

    assert.equal(await UserAddress.count({ where: { userId: users.a.id } }), 2);
  });

  await t.test('el dueño puede editar su dirección', async () => {
    const address = await findByLabel(casa);
    const response = await post(
      `/profile/addresses/${address.id}/edit`,
      valid(casa, { line1: 'Carrera 9 # 8-7' }),
      'a'
    );

    assert.equal(response.status, 302);
    await address.reload();
    assert.equal(address.line1, 'Carrera 9 # 8-7');
    assert.equal(address.isPrimary, false);
  });

  await t.test('hacer principal deja una sola principal', async () => {
    const address = await findByLabel(casa);
    const response = await post(
      `/profile/addresses/${address.id}/primary`,
      {},
      'a'
    );

    assert.equal(response.status, 302);
    const current = await primaries();
    assert.equal(current.length, 1);
    assert.equal(current[0].id, address.id);
  });

  await t.test('otro usuario no puede ver, editar ni borrar', async () => {
    const address = await findByLabel(casa);
    const base = `/profile/addresses/${address.id}`;

    assert.equal((await get(`${base}/edit`, 'b')).status, 403);
    assert.equal(
      (await post(`${base}/edit`, valid('Hackeada'), 'b')).status,
      403
    );
    assert.equal((await post(`${base}/primary`, {}, 'b')).status, 403);
    assert.equal((await post(`${base}/delete`, {}, 'b')).status, 403);

    await address.reload();
    assert.equal(address.label, casa);

    const listB = await (await get('/profile/addresses', 'b')).text();
    assert.ok(!listB.includes(casa));
  });

  await t.test('una dirección inexistente responde 404', async () => {
    const response = await get('/profile/addresses/999999999/edit', 'a');

    assert.equal(response.status, 404);
  });

  await t.test('al borrar la principal, otra pasa a serlo', async () => {
    const address = await findByLabel(casa);
    const response = await post(
      `/profile/addresses/${address.id}/delete`,
      {},
      'a'
    );

    assert.equal(response.status, 302);
    assert.equal(await UserAddress.count({ where: { userId: users.a.id } }), 1);

    const current = await primaries();
    assert.equal(current.length, 1);
    assert.equal(current[0].label, trabajo);
  });
});
