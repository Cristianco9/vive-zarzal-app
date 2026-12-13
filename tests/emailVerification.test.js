import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  Category,
  EmailVerificationToken,
  Publication,
  User,
} from '../src/db/models/index.js';
import { setTransport } from '../src/utils/mailer.js';

let server;
let baseUrl;
let client;
let category;
let user;

// Correos "enviados": la prueba los captura en vez de mandarlos de verdad
const sent = [];

const suffix = Date.now().toString().slice(-9);
const account = {
  firstName: 'Vera',
  lastName: 'Correo',
  username: `verif${suffix}`,
  email: `verif${suffix}@example.com`,
  password: 'password123',
};

const createClient = () => {
  const jar = new Map();

  const send = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});

    if (jar.size) {
      headers.set(
        'cookie',
        [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
      );
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      redirect: 'manual',
    });

    (response.headers.getSetCookie?.() || []).forEach((item) => {
      const [pair] = item.split(';');
      const index = pair.indexOf('=');
      jar.set(pair.slice(0, index), pair.slice(index + 1));
    });

    return response;
  };

  // Abre la página de inicio y saca el token CSRF, como haría un navegador.
  const csrfToken = async () => {
    const page = await send('/');
    const html = await page.text();
    return html.match(/name="_csrf" value="([a-f0-9]+)"/)?.[1];
  };

  return {
    get: (path) => send(path),

    form: async (path, data) => {
      const token = await csrfToken();

      return send(path, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ ...data, _csrf: token }).toString(),
      });
    },

    publication: async (path, fields) => {
      const token = await csrfToken();
      const body = new FormData();

      Object.entries(fields).forEach(([key, value]) => {
        body.set(key, value);
      });

      const separator = path.includes('?') ? '&' : '?';

      return send(`${path}${separator}_csrf=${token}`, {
        method: 'POST',
        body,
      });
    },
  };
};

const tokenFrom = (message) => message.text.match(/token=([a-f0-9]+)/)[1];
const fresh = () => User.findByPk(user.id);
const locationOf = (response) => response.headers.get('location') || '';

const publicationFields = (title) => ({
  type: 'dish',
  title,
  description: 'Una descripción suficientemente larga para pasar.',
  categoryId: String(category.id),
});

before(async () => {
  await sequelize.authenticate();

  setTransport({
    sendMail: async (message) => {
      sent.push(message);
      return {};
    },
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  category = await Category.findOne({ order: [['id', 'ASC']] });
  assert.ok(category, 'Faltan categorías. Ejecuta "npm run seeds:run".');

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
});

after(async () => {
  if (user) {
    await EmailVerificationToken.destroy({ where: { userId: user.id } });
  }
  await User.destroy({ where: { username: account.username } });
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
  setTransport(undefined);
});

test('verificación de correo electrónico', async (t) => {
  let firstToken;
  let secondToken;

  await t.test('el registro envía el enlace y deja la cuenta sin verificar', async () => {
    assert.equal(sent.length, 1);
    assert.equal(sent[0].to, account.email);
    firstToken = tokenFrom(sent[0]);
    assert.equal((await fresh()).emailVerifiedAt, null);
  });

  await t.test('un usuario sin verificar ve el aviso con el botón de reenviar', async () => {
    const response = await client.get('/');
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.ok(html.includes('Tu correo no está verificado'));
    assert.ok(html.includes('/verify-email/resend'));
  });

  await t.test('reenviar manda un enlace nuevo e invalida el anterior', async () => {
    const response = await client.form('/verify-email/resend', {});

    assert.equal(response.status, 302);
    assert.equal(sent.length, 2);
    assert.equal(sent[1].to, account.email);

    secondToken = tokenFrom(sent[1]);
    assert.notEqual(secondToken, firstToken);

    const oldLink = await client.get(`/verify-email?token=${firstToken}`);
    assert.equal(oldLink.status, 400);
  });

  await t.test('un enlace inventado responde 400', async () => {
    const response = await client.get('/verify-email?token=no-existe');

    assert.equal(response.status, 400);
  });

  await t.test('el enlace verifica el correo y no sirve por segunda vez', async () => {
    const response = await client.get(`/verify-email?token=${secondToken}`);

    assert.equal(response.status, 302);
    assert.ok((await fresh()).emailVerifiedAt);

    const again = await client.get(`/verify-email?token=${secondToken}`);
    assert.equal(again.status, 400);
  });

  await t.test('un usuario verificado ya no ve el aviso', async () => {
    const response = await client.get('/');
    const html = await response.text();

    assert.equal(response.status, 200);
    assert.ok(!html.includes('Tu correo no está verificado'));
  });

  await t.test('reenviar con el correo ya verificado no envía nada', async () => {
    const before = sent.length;
    const response = await client.form('/verify-email/resend', {});

    assert.equal(response.status, 302);
    assert.equal(sent.length, before);
  });

  await t.test('reenviar sin sesión manda al inicio de sesión', async () => {
    const anonymous = createClient();
    const response = await anonymous.form('/verify-email/resend', {});

    assert.equal(response.status, 302);
    assert.ok(locationOf(response).startsWith('/login'));
  });

  await t.test('sin verificar no se puede publicar', async () => {
    await User.update({ emailVerifiedAt: null }, { where: { id: user.id } });

    const form = await client.get('/publications/new');
    assert.equal(form.status, 302);
    assert.ok(locationOf(form).startsWith('/?error='));

    const create = await client.publication(
      '/publications',
      publicationFields(`Bloqueada ${suffix}`)
    );
    assert.equal(create.status, 302);
    assert.ok(locationOf(create).startsWith('/?error='));

    const total = await Publication.count({ where: { userId: user.id } });
    assert.equal(total, 0);
  });

  await t.test('con el correo verificado sí se puede publicar', async () => {
    await user.update({ emailVerifiedAt: new Date() });

    const form = await client.get('/publications/new');
    assert.equal(form.status, 200);

    const create = await client.publication(
      '/publications',
      publicationFields(`Permitida ${suffix}`)
    );
    assert.equal(create.status, 302);
    assert.ok(!locationOf(create).startsWith('/?error='));

    const total = await Publication.count({ where: { userId: user.id } });
    assert.equal(total, 1);
  });

  await t.test('editar el perfil sin cambiar el correo mantiene la verificación', async () => {
    const response = await client.form('/profile/edit', {
      firstName: account.firstName,
      lastName: account.lastName,
      email: account.email,
      bio: 'Una biografía nueva',
    });

    assert.equal(response.status, 302);
    assert.ok((await fresh()).emailVerifiedAt);
  });

  await t.test('cambiar el correo reinicia la verificación y envía un enlace nuevo', async () => {
    const newEmail = `nuevo${suffix}@example.com`;
    const before = sent.length;

    const response = await client.form('/profile/edit', {
      firstName: account.firstName,
      lastName: account.lastName,
      email: newEmail,
      bio: 'Una biografía nueva',
    });

    assert.equal(response.status, 302);

    const updated = await fresh();
    assert.equal(updated.email, newEmail);
    assert.equal(updated.emailVerifiedAt, null);

    assert.equal(sent.length, before + 1);
    assert.equal(sent[sent.length - 1].to, newEmail);
  });
});