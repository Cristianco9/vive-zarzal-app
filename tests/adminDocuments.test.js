import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  DocumentType,
  Role,
  User,
  UserDocument,
} from '../src/db/models/index.js';
import { SUPPORTS_DIR } from '../src/middlewares/uploadSupport.js';
import { signToken } from '../src/utils/auth.js';
import { csrfHeaders } from './helpers/csrf.js';

const suffix = Date.now().toString().slice(-9);
const supportName = `admdoc-${suffix}.pdf`;

let server;
let baseUrl;
let docA;
let docB;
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

before(async () => {
  await sequelize.authenticate();

  const type = await DocumentType.findOne({
    where: { isActive: true },
    order: [['id', 'ASC']],
  });
  assert.ok(
    type,
    'No hay tipos de documento. Ejecuta "npm run migrations:run" y "npm run seeds:run".'
  );

  const definitions = {
    admin: 'admin',
    moderator: 'moderator',
    owner: 'member',
    other: 'member',
  };

  for (const [name, roleSlug] of Object.entries(definitions)) {
    const role = await Role.findOne({ where: { slug: roleSlug } });
    assert.ok(role);

    const user = await User.create({
      firstName: 'Doc',
      lastName: name,
      username: `admdoc_${name}_${suffix}`,
      email: `admdoc_${name}_${suffix}@example.com`,
      password: 'no-se-usa-en-estas-pruebas',
    });
    await user.addRole(role);

    users[name] = user;
    cookies[name] = `authentication=${signToken(user)}`;
  }

  fs.mkdirSync(SUPPORTS_DIR, { recursive: true });
  fs.writeFileSync(path.join(SUPPORTS_DIR, supportName), '%PDF-1.4 prueba');

  docA = await UserDocument.create({
    userId: users.owner.id,
    documentTypeId: type.id,
    documentNumber: `ADM-${suffix}`,
    supportPath: supportName,
  });
  docB = await UserDocument.create({
    userId: users.other.id,
    documentTypeId: type.id,
    documentNumber: `ADM2-${suffix}`,
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await User.destroy({
    where: { id: Object.values(users).map((user) => user.id) },
  });
  fs.rmSync(path.join(SUPPORTS_DIR, supportName), { force: true });

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('verificación de documentos por el administrador', async (t) => {
  await t.test('sin sesión redirige al login', async () => {
    const response = await get('/admin/documents');

    assert.equal(response.status, 302);
    assert.match(location(response), /^\/login\?next=/);
  });

  await t.test('member y moderator reciben 403', async () => {
    assert.equal((await get('/admin/documents', 'owner')).status, 403);
    assert.equal((await get('/admin/documents', 'moderator')).status, 403);
  });

  await t.test('el admin ve los pendientes y puede filtrar', async () => {
    const pending = await get('/admin/documents', 'admin');
    const html = await pending.text();

    assert.equal(pending.status, 200);
    assert.match(html, new RegExp(docA.documentNumber));
    assert.match(html, new RegExp(docB.documentNumber));

    const verified = await (
      await get('/admin/documents?status=verified', 'admin')
    ).text();
    assert.ok(!verified.includes(docA.documentNumber));
  });

  await t.test('un member no puede verificar por POST', async () => {
    const response = await post(
      `/admin/documents/${docA.id}/verify`,
      {},
      'owner'
    );

    assert.equal(response.status, 403);
    await docA.reload();
    assert.equal(docA.isVerified, false);
  });

  await t.test('no se verifica un documento sin soporte', async () => {
    const response = await post(
      `/admin/documents/${docB.id}/verify`,
      {},
      'admin'
    );

    assert.equal(response.status, 302);
    assert.match(location(response), /error=/);
    await docB.reload();
    assert.equal(docB.isVerified, false);
  });

  await t.test('el admin verifica un documento con soporte', async () => {
    const response = await post(
      `/admin/documents/${docA.id}/verify`,
      {},
      'admin'
    );

    assert.equal(response.status, 302);
    assert.match(location(response), /success=/);
    await docA.reload();
    assert.equal(docA.isVerified, true);
    assert.ok(docA.verifiedAt);
  });

  await t.test('el perfil público muestra la insignia sin el número', async () => {
    const html = await (await get(`/users/${users.owner.id}`)).text();

    assert.match(html, /badge-verified/);
    assert.ok(!html.includes(docA.documentNumber));

    const other = await (await get(`/users/${users.other.id}`)).text();
    assert.ok(!/badge-verified/.test(other));
  });

  await t.test('verificar de nuevo no cambia nada', async () => {
    const before = docA.verifiedAt.getTime();
    const response = await post(
      `/admin/documents/${docA.id}/verify`,
      {},
      'admin'
    );

    assert.equal(response.status, 302);
    assert.match(location(response), /success=/);
    await docA.reload();
    assert.equal(docA.verifiedAt.getTime(), before);
  });

  await t.test('el listado separa verificados y pendientes', async () => {
    const verified = await (
      await get('/admin/documents?status=verified', 'admin')
    ).text();
    const pending = await (
      await get('/admin/documents?status=pending', 'admin')
    ).text();

    assert.match(verified, new RegExp(docA.documentNumber));
    assert.ok(!pending.includes(docA.documentNumber));
  });

  await t.test('el admin puede ver el soporte; los demás no', async () => {
    const admin = await get(`/admin/documents/${docA.id}/support`, 'admin');
    assert.equal(admin.status, 200);

    assert.equal(
      (await get(`/admin/documents/${docB.id}/support`, 'admin')).status,
      404
    );
    assert.equal(
      (await get(`/admin/documents/${docA.id}/support`, 'other')).status,
      403
    );
    assert.equal(
      (await get(`/admin/documents/${docA.id}/support`)).status,
      302
    );
  });

  await t.test('el admin revoca la verificación', async () => {
    const response = await post(
      `/admin/documents/${docA.id}/revoke`,
      {},
      'admin'
    );

    assert.equal(response.status, 302);
    assert.match(location(response), /success=/);
    await docA.reload();
    assert.equal(docA.isVerified, false);
    assert.equal(docA.verifiedAt, null);

    const html = await (await get(`/users/${users.owner.id}`)).text();
    assert.ok(!/badge-verified/.test(html));
  });

  await t.test('revocar un documento no verificado muestra un aviso', async () => {
    const response = await post(
      `/admin/documents/${docA.id}/revoke`,
      {},
      'admin'
    );

    assert.equal(response.status, 302);
    assert.match(location(response), /error=/);
  });

  await t.test('un documento inexistente o con id inválido responde 404', async () => {
    assert.equal(
      (await post('/admin/documents/999999999/verify', {}, 'admin')).status,
      404
    );
    assert.equal(
      (await post('/admin/documents/abc/revoke', {}, 'admin')).status,
      404
    );
  });
});
