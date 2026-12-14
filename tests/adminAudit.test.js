import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  AuditLog,
  Category,
  DocumentType,
  Publication,
  Report,
  Role,
  User,
  UserDocument,
} from '../src/db/models/index.js';
import { signToken } from '../src/utils/auth.js';
import './helpers/csrfFetch.js';

const suffix = Date.now().toString().slice(-9);

let server;
let baseUrl;
let category;
let docType;
const roles = {};
const users = {};
const cookies = {};
const createdAuditIds = [];

const req = (route, { method = 'GET', as, body } = {}) => {
  const headers = {};
  if (as) headers.cookie = cookies[as];
  if (body) headers['content-type'] = 'application/x-www-form-urlencoded';

  return fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body ? new URLSearchParams(body).toString() : undefined,
    redirect: 'manual',
  });
};

before(async () => {
  await sequelize.authenticate();

  for (const slug of ['admin', 'moderator', 'member']) {
    roles[slug] = await Role.findOne({ where: { slug } });
    assert.ok(roles[slug], 'No hay roles. Ejecuta "npm run seeds:run".');
  }

  for (const [name, roleSlug] of Object.entries({
    admin: 'admin',
    moderator: 'moderator',
    member: 'member',
    target: 'member',
  })) {
    const user = await User.create({
      firstName: 'Aud',
      lastName: name,
      username: `aud_${name}_${suffix}`,
      email: `aud_${name}_${suffix}@example.com`,
      password: 'no-se-usa-en-estas-pruebas',
    });
    await user.addRole(roles[roleSlug]);
    users[name] = user;
    cookies[name] = `authentication=${signToken(user)}`;
  }

  category = await Category.create({
    name: `Aud cat ${suffix}`,
    slug: `aud-cat-${suffix}`,
  });

  docType = await DocumentType.findOne();
  assert.ok(docType, 'No hay tipos de documento.');

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (createdAuditIds.length) {
    await AuditLog.destroy({ where: { id: createdAuditIds } });
  }
  await AuditLog.destroy({
    where: { actorId: Object.values(users).map((u) => u.id) },
  });
  await User.destroy({
    where: { id: Object.values(users).map((u) => u.id) },
  });
  await Category.destroy({ where: { id: category.id } });

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('auditoría: control de acceso y navegación', async (t) => {
  await t.test('sin sesión redirige a login', async () => {
    const res = await req('/admin/audit');
    assert.equal(res.status, 302);
    assert.match(res.headers.get('location') || '', /^\/login\?next=/);
  });

  await t.test('member y moderator reciben 403', async () => {
    assert.equal((await req('/admin/audit', { as: 'member' })).status, 403);
    assert.equal((await req('/admin/audit', { as: 'moderator' })).status, 403);
  });

  await t.test('admin accede a la vista y ve el enlace en el menú', async () => {
    const res = await req('/admin/audit', { as: 'admin' });
    const html = await res.text();

    assert.equal(res.status, 200);
    assert.ok(html.includes('Auditoría de acciones administrativas'));
    assert.ok(html.includes('href="/admin/audit"'));
  });

  await t.test('moderator no ve el enlace Auditoría en el menú', async () => {
    const html = await (await req('/admin/reports', { as: 'moderator' })).text();
    assert.ok(!html.includes('href="/admin/audit"'));
  });
});

test('auditoría: registra asignación/retiro de roles, verificación de documentos y revisión de reportes', async (t) => {
  await t.test('asignar y quitar rol registra entradas de auditoría', async () => {
    const assignRes = await req(`/admin/users/${users.target.id}/roles`, {
      method: 'POST',
      as: 'admin',
      body: { roleId: String(roles.moderator.id) },
    });
    assert.equal(assignRes.status, 302);

    const assignedEntry = await AuditLog.findOne({
      where: {
        actorId: users.admin.id,
        action: 'role.assigned',
        targetType: 'user_role',
        targetId: users.target.id,
      },
      order: [['id', 'DESC']],
    });
    assert.ok(assignedEntry);
    createdAuditIds.push(assignedEntry.id);

    const removeRes = await req(
      `/admin/users/${users.target.id}/roles/${roles.moderator.id}/delete`,
      { method: 'POST', as: 'admin' },
    );
    assert.equal(removeRes.status, 302);

    const removedEntry = await AuditLog.findOne({
      where: {
        actorId: users.admin.id,
        action: 'role.removed',
        targetType: 'user_role',
        targetId: users.target.id,
      },
      order: [['id', 'DESC']],
    });
    assert.ok(removedEntry);
    createdAuditIds.push(removedEntry.id);
  });

  await t.test('verificar y revocar documento registra entradas de auditoría', async () => {
    const doc = await UserDocument.create({
      userId: users.target.id,
      documentTypeId: docType.id,
      documentNumber: `99${suffix}`,
      supportPath: 'fake-support.pdf',
      isVerified: false,
    });

    const verifyRes = await req(`/admin/documents/${doc.id}/verify`, {
      method: 'POST',
      as: 'admin',
      body: { status: 'pending' },
    });
    assert.equal(verifyRes.status, 302);

    const verifiedEntry = await AuditLog.findOne({
      where: {
        actorId: users.admin.id,
        action: 'document.verified',
        targetType: 'user_document',
        targetId: doc.id,
      },
    });
    assert.ok(verifiedEntry);
    createdAuditIds.push(verifiedEntry.id);

    const revokeRes = await req(`/admin/documents/${doc.id}/revoke`, {
      method: 'POST',
      as: 'admin',
      body: { status: 'verified' },
    });
    assert.equal(revokeRes.status, 302);

    const revokedEntry = await AuditLog.findOne({
      where: {
        actorId: users.admin.id,
        action: 'document.revoked',
        targetType: 'user_document',
        targetId: doc.id,
      },
    });
    assert.ok(revokedEntry);
    createdAuditIds.push(revokedEntry.id);
  });

  await t.test('aprobar y descartar reportes registra entradas de auditoría', async () => {
    const pub = await Publication.create({
      userId: users.member.id,
      categoryId: category.id,
      type: 'dish',
      title: `Auditoria pub ${suffix}`,
      description: 'Descripción suficientemente larga para prueba.',
    });

    const rep1 = await Report.create({
      reporterId: users.target.id,
      publicationId: pub.id,
      reason: 'spam',
      status: 'pending',
    });

    const approveRes = await req(`/admin/reports/${rep1.id}/approve`, {
      method: 'POST',
      as: 'moderator',
    });
    assert.equal(approveRes.status, 302);

    const approvedEntry = await AuditLog.findOne({
      where: {
        actorId: users.moderator.id,
        action: 'report.approved',
        targetType: 'report',
        targetId: rep1.id,
      },
    });
    assert.ok(approvedEntry);
    createdAuditIds.push(approvedEntry.id);

    const rep2 = await Report.create({
      reporterId: users.member.id,
      publicationId: pub.id,
      reason: 'offensive',
      status: 'pending',
    });

    const dismissRes = await req(`/admin/reports/${rep2.id}/dismiss`, {
      method: 'POST',
      as: 'admin',
    });
    assert.equal(dismissRes.status, 302);

    const dismissedEntry = await AuditLog.findOne({
      where: {
        actorId: users.admin.id,
        action: 'report.dismissed',
        targetType: 'report',
        targetId: rep2.id,
      },
    });
    assert.ok(dismissedEntry);
    createdAuditIds.push(dismissedEntry.id);

    const listHtml = await (await req('/admin/audit', { as: 'admin' })).text();
    assert.ok(listHtml.includes(`@${users.admin.username}`));
    assert.ok(listHtml.includes(`@${users.moderator.username}`));
  });
});