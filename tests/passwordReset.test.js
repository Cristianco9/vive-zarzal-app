import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import { PasswordResetToken, Role, User } from '../src/db/models/index.js';
import { hashPassword } from '../src/utils/auth.js';
import { setTransport } from '../src/utils/mailer.js';
import './helpers/csrfFetch.js';

const suffix = Date.now().toString().slice(-9);
const OLD_PASSWORD = 'ClaveVieja123';
const NEW_PASSWORD = 'ClaveNueva456';

let server;
let baseUrl;
let user;
const sent = [];

const location = (response) => response.headers.get('location') || '';

const get = (route) =>
  fetch(`${baseUrl}${route}`, { redirect: 'manual' });

const post = (route, data = {}) =>
  fetch(`${baseUrl}${route}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(data).toString(),
    redirect: 'manual',
  });

const tokenFrom = (message) => message.text.match(/token=([a-f0-9]+)/)[1];

// Pide el enlace y devuelve el token que "llegó" al correo simulado.
const requestToken = async () => {
  sent.length = 0;
  await post('/forgot-password', { email: user.email });
  return sent.length ? tokenFrom(sent.at(-1)) : null;
};

const login = (password) =>
  post('/login', { identifier: user.email, password });

before(async () => {
  await sequelize.authenticate();

  const member = await Role.findOne({ where: { slug: 'member' } });
  assert.ok(
    member,
    'Faltan datos. Ejecuta "npm run migrations:run" y "npm run seeds:run".'
  );

  user = await User.create({
    firstName: 'Reset',
    lastName: 'Prueba',
    username: `reset_${suffix}`,
    email: `reset_${suffix}@example.com`,
    password: await hashPassword(OLD_PASSWORD),
  });
  await user.addRole(member);

  // Transporte simulado: guarda los mensajes en lugar de enviarlos.
  setTransport({
    sendMail: async (message) => {
      sent.push(message);
      return { messageId: 'simulado' };
    },
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  setTransport(undefined);

  // Los tokens se borran en cascada con el usuario.
  await User.destroy({ where: { id: user.id } });

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('recuperación de contraseña', async (t) => {
  await t.test('responde igual si el correo existe o no', async () => {
    sent.length = 0;

    const existing = await post('/forgot-password', { email: user.email });
    const unknown = await post('/forgot-password', {
      email: `nadie_${suffix}@example.com`,
    });

    assert.equal(existing.status, 302);
    assert.equal(unknown.status, 302);
    assert.equal(location(existing), location(unknown));
    assert.match(location(existing), /^\/login\?success=/);

    // Solo se envía correo cuando la cuenta existe.
    assert.equal(sent.length, 1);
  });

  await t.test('envía el correo y guarda solo el hash del token', async () => {
    const token = await requestToken();

    assert.ok(token, 'No se envió el correo');
    assert.equal(sent.at(-1).to, user.email);

    const record = await PasswordResetToken.findOne({
      where: { userId: user.id, usedAt: null },
    });
    assert.ok(record);
    assert.notEqual(record.tokenHash, token);
    assert.equal(record.tokenHash.length, 64);
  });

  await t.test('rechaza un correo con formato inválido', async () => {
    const response = await post('/forgot-password', { email: 'no-es-correo' });

    assert.equal(response.status, 400);
  });

  await t.test('un enlace desconocido no sirve', async () => {
    const response = await get('/reset-password?token=abc123');

    assert.equal(response.status, 400);
  });

  await t.test('pedir otro enlace invalida el anterior', async () => {
    const first = await requestToken();
    const second = await requestToken();

    assert.notEqual(first, second);
    assert.equal((await get(`/reset-password?token=${first}`)).status, 400);
    assert.equal((await get(`/reset-password?token=${second}`)).status, 200);
  });

  await t.test('rechaza contraseñas distintas sin gastar el token', async () => {
    const token = await requestToken();

    const mismatch = await post('/reset-password', {
      token,
      password: NEW_PASSWORD,
      confirmPassword: 'otra-distinta',
    });
    assert.equal(mismatch.status, 400);

    const short = await post('/reset-password', {
      token,
      password: '123',
      confirmPassword: '123',
    });
    assert.equal(short.status, 400);

    // El token sigue siendo válido y la contraseña no cambió.
    assert.equal((await get(`/reset-password?token=${token}`)).status, 200);
    assert.equal((await login(OLD_PASSWORD)).status, 302);
  });

  await t.test('un token válido cambia la contraseña', async () => {
    const token = await requestToken();

    const response = await post('/reset-password', {
      token,
      password: NEW_PASSWORD,
      confirmPassword: NEW_PASSWORD,
    });

    assert.equal(response.status, 302);
    assert.match(location(response), /^\/login\?success=/);

    const withNew = await login(NEW_PASSWORD);
    assert.equal(withNew.status, 302);
    assert.match(withNew.headers.get('set-cookie') || '', /authentication=/);

    assert.equal((await login(OLD_PASSWORD)).status, 401);

    const record = await PasswordResetToken.findOne({
      where: { userId: user.id },
      order: [['id', 'DESC']],
    });
    assert.ok(record.usedAt);
  });

  await t.test('un token usado no se puede reutilizar', async () => {
    const token = await requestToken();

    const firstUse = await post('/reset-password', {
      token,
      password: OLD_PASSWORD,
      confirmPassword: OLD_PASSWORD,
    });
    assert.equal(firstUse.status, 302);

    const reuse = await post('/reset-password', {
      token,
      password: 'IntentoReuso789',
      confirmPassword: 'IntentoReuso789',
    });
    assert.equal(reuse.status, 400);
    assert.equal((await get(`/reset-password?token=${token}`)).status, 400);

    // La contraseña sigue siendo la del primer uso.
    assert.equal((await login('IntentoReuso789')).status, 401);
    assert.equal((await login(OLD_PASSWORD)).status, 302);
  });

  await t.test('un token vencido se rechaza', async () => {
    const token = await requestToken();

    await PasswordResetToken.update(
      { expiresAt: new Date(Date.now() - 60 * 1000) },
      { where: { userId: user.id, usedAt: null } }
    );

    assert.equal((await get(`/reset-password?token=${token}`)).status, 400);

    const response = await post('/reset-password', {
      token,
      password: 'ClaveTardia000',
      confirmPassword: 'ClaveTardia000',
    });
    assert.equal(response.status, 400);
    assert.equal((await login('ClaveTardia000')).status, 401);
  });
});