import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  Category,
  Comment,
  Publication,
  Report,
  Role,
  User,
} from '../src/db/models/index.js';
import { signToken } from '../src/utils/auth.js';
import { getMetrics, WEEKS_SHOWN } from '../src/utils/metrics.js';

const suffix = Date.now().toString().slice(-9);

let server;
let baseUrl;
let category;
let emptyCategory;
const users = {};
const cookies = {};

const get = (route, as) =>
  fetch(`${baseUrl}${route}`, {
    headers: as ? { cookie: cookies[as] } : {},
    redirect: 'manual',
  });

const countFor = (metrics, categoryId) =>
  metrics.byCategory.find((item) => item.id === categoryId)?.total;

before(async () => {
  await sequelize.authenticate();

  const roles = {};
  for (const slug of ['admin', 'moderator', 'member']) {
    roles[slug] = await Role.findOne({ where: { slug } });
    assert.ok(roles[slug], 'No hay roles. Ejecuta "npm run seeds:run".');
  }

  for (const [name, roleSlug] of Object.entries({
    admin: 'admin',
    moderator: 'moderator',
    member: 'member',
  })) {
    const user = await User.create({
      firstName: 'Met',
      lastName: name,
      username: `met_${name}_${suffix}`,
      email: `met_${name}_${suffix}@example.com`,
      password: 'no-se-usa-en-estas-pruebas',
    });
    await user.addRole(roles[roleSlug]);
    users[name] = user;
    cookies[name] = `authentication=${signToken(user)}`;
  }

  category = await Category.create({
    name: `Met cat ${suffix}`,
    slug: `met-cat-${suffix}`,
  });
  emptyCategory = await Category.create({
    name: `Met vacia ${suffix}`,
    slug: `met-vacia-${suffix}`,
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await User.destroy({
    where: { id: Object.values(users).map((user) => user.id) },
  });
  await Category.destroy({
    where: { id: [category.id, emptyCategory.id] },
  });

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('panel de métricas: control de acceso', async (t) => {
  await t.test('sin sesión redirige a login', async () => {
    const res = await get('/admin/metrics');
    assert.equal(res.status, 302);
    assert.match(res.headers.get('location') || '', /^\/login\?next=/);
  });

  await t.test('member y moderator reciben 403', async () => {
    assert.equal((await get('/admin/metrics', 'member')).status, 403);
    assert.equal((await get('/admin/metrics', 'moderator')).status, 403);
  });

  await t.test('admin accede y ve el panel', async () => {
    const res = await get('/admin/metrics', 'admin');
    const html = await res.text();

    assert.equal(res.status, 200);
    assert.ok(html.includes('Panel de métricas'));
    assert.ok(html.includes('Usuarios registrados'));
    assert.ok(html.includes('Publicaciones por categoría'));
    assert.ok(html.includes('Publicaciones por semana'));
    assert.ok(html.includes('Reportes pendientes'));
    assert.ok(html.includes('Actividad reciente'));
  });

  await t.test('el enlace Métricas solo sale en el menú del admin', async () => {
    const asAdmin = await (await get('/admin/metrics', 'admin')).text();
    const asModerator = await (await get('/admin/reports', 'moderator')).text();

    assert.ok(asAdmin.includes('href="/admin/metrics"'));
    assert.ok(!asModerator.includes('href="/admin/metrics"'));
  });
});

test('panel de métricas: cálculo de los números', async (t) => {
  const before = await getMetrics();
  let visible;
  let hidden;

  await t.test('prepara datos', async () => {
    visible = await Publication.create({
      userId: users.member.id,
      categoryId: category.id,
      type: 'dish',
      title: `Metrica visible ${suffix}`,
      description: 'Una descripción suficientemente larga.',
    });
    hidden = await Publication.create({
      userId: users.member.id,
      categoryId: category.id,
      type: 'dish',
      title: `Metrica oculta ${suffix}`,
      description: 'Una descripción suficientemente larga.',
      isHidden: true,
    });
    await Comment.create({
      userId: users.admin.id,
      publicationId: visible.id,
      content: 'Comentario de prueba para métricas',
    });
    await Report.create({
      reporterId: users.admin.id,
      publicationId: visible.id,
      reason: 'spam',
      status: 'pending',
    });
    await Report.create({
      reporterId: users.moderator.id,
      publicationId: visible.id,
      reason: 'spam',
      status: 'dismissed',
    });
  });

  await t.test('publicaciones por categoría ignora las ocultas e incluye las vacías', async () => {
    const after = await getMetrics();

    assert.equal(countFor(after, category.id), 1);
    assert.equal(countFor(after, emptyCategory.id), 0);
    // Otros archivos de prueba pueden crear datos en paralelo: en los totales
    // globales se exige al menos 1 (la oculta no cuenta, la visible sí).
    assert.ok(
      after.totals.publications.total - before.totals.publications.total >= 1
    );
    assert.ok(hidden.isHidden);
  });

  await t.test('solo cuenta como pendientes los reportes pending', async () => {
    const after = await getMetrics();

    assert.ok(after.totals.reports.pending - before.totals.reports.pending >= 1);
    assert.ok(after.totals.reports.total - before.totals.reports.total >= 2);
    assert.ok(after.totals.reports.total > after.totals.reports.pending);
  });

  await t.test('usuarios registrados suma los nuevos', async () => {
    const after = await getMetrics();

    assert.ok(after.totals.users.total >= before.totals.users.total);
    assert.ok(after.totals.users.lastWeek >= 3);
  });

  await t.test('publicaciones por semana: semanas completas y la actual suma las nuevas', async () => {
    const after = await getMetrics();
    const last = after.byWeek[after.byWeek.length - 1];
    const previousLast = before.byWeek[before.byWeek.length - 1];

    assert.equal(after.byWeek.length, WEEKS_SHOWN);
    assert.ok(last.total - previousLast.total >= 1);
    assert.deepEqual(
      after.byWeek.map((week) => week.weekStart),
      [...after.byWeek.map((week) => week.weekStart)].sort()
    );
  });

  await t.test('la actividad reciente trae lo último y no excede el límite', async () => {
    const after = await getMetrics();

    assert.ok(after.activity.length <= 10);
    assert.ok(
      after.activity.some(
        (event) => event.kind === 'publication' && event.refId === visible.id
      )
    );
    assert.ok(
      !after.activity.some(
        (event) => event.kind === 'publication' && event.refId === hidden.id
      )
    );

    const times = after.activity.map((event) => new Date(event.at).getTime());
    assert.deepEqual(times, [...times].sort((a, b) => b - a));
  });
});
