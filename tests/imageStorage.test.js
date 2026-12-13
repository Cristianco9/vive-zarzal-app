import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  Category,
  Publication,
  Role,
  User,
} from '../src/db/models/index.js';
import {
  BaseImageStorage,
  LocalImageStorage,
  S3ImageStorage,
  createImageStorageFromEnv,
  getImageStorage,
  setImageStorage,
} from '../src/storage/imageStorage.js';
import { migrateLocalImagesToS3 } from '../scripts/migrate-images-to-s3.js';
import { signToken } from '../src/utils/auth.js';
import './helpers/csrfFetch.js';

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

const suffix = Date.now().toString().slice(-9);
let tempDir;
let server;
let baseUrl;
let user;
let category;
let cookie;
let originalStorage;

before(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vive-zarzal-storage-'));
  originalStorage = getImageStorage();

  await sequelize.authenticate();
  const memberRole = await Role.findOne({ where: { slug: 'member' } });
  assert.ok(memberRole, 'No hay roles. Ejecuta "npm run seeds:run".');

  user = await User.create({
    firstName: 'Img',
    lastName: 'Tester',
    username: `img_tester_${suffix}`,
    email: `img_tester_${suffix}@example.com`,
    password: 'no-se-usa-en-estas-pruebas',
    emailVerifiedAt: new Date(),
  });
  await user.addRole(memberRole);
  cookie = `authentication=${signToken(user)}`;

  category = await Category.create({
    name: `Img cat ${suffix}`,
    slug: `img-cat-${suffix}`,
  });

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  setImageStorage(originalStorage);

  if (user) {
    await Publication.destroy({ where: { userId: user.id } });
    await User.destroy({ where: { id: user.id } });
  }
  if (category) {
    await Category.destroy({ where: { id: category.id } });
  }

  if (tempDir) {
    await fs.rm(tempDir, { recursive: true, force: true });
  }

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('LocalImageStorage guarda, resuelve URL y elimina archivos', async () => {
  const localDir = path.join(tempDir, 'local-uploads');
  const storage = new LocalImageStorage({ uploadsDir: localDir });

  const saved = await storage.save({
    buffer: PNG_1X1,
    key: 'sample-dish.png',
    contentType: 'image/png',
  });

  assert.equal(saved.key, 'sample-dish.png');
  assert.equal(saved.url, '/uploads/sample-dish.png');

  const diskStat = await fs.stat(path.join(localDir, 'sample-dish.png'));
  assert.equal(diskStat.size, PNG_1X1.length);

  await storage.delete(saved.url);
  await assert.rejects(
    fs.stat(path.join(localDir, 'sample-dish.png')),
    /ENOENT/,
  );
});

test('S3ImageStorage envía PutObject/DeleteObject y construye URL pública', async () => {
  const sentCommands = [];
  const fakeS3Client = {
    async send(command) {
      sentCommands.push(command);
      return {};
    },
  };

  const s3 = new S3ImageStorage({
    bucket: 'vive-zarzal-media',
    region: 'us-east-1',
    endpoint: 'http://localhost:9000',
    forcePathStyle: true,
    client: fakeS3Client,
  });

  const saved = await s3.save({
    buffer: PNG_1X1,
    key: '1700000000-1.png',
    contentType: 'image/png',
  });

  assert.equal(saved.key, 'uploads/1700000000-1.png');
  assert.equal(
    saved.url,
    'http://localhost:9000/vive-zarzal-media/uploads/1700000000-1.png',
  );
  assert.equal(sentCommands.length, 1);
  assert.equal(sentCommands[0].input.Bucket, 'vive-zarzal-media');
  assert.equal(sentCommands[0].input.Key, 'uploads/1700000000-1.png');
  assert.equal(sentCommands[0].input.ContentType, 'image/png');

  await s3.delete(saved.url);
  assert.equal(sentCommands.length, 2);
  assert.equal(sentCommands[1].input.Key, 'uploads/1700000000-1.png');

  // Ignora URLs locales cuando se usa S3
  await s3.delete('/uploads/otra-imagen.png');
  assert.equal(sentCommands.length, 2);
});

test('createImageStorageFromEnv selecciona local por defecto y s3 cuando se configura', () => {
  assert.ok(createImageStorageFromEnv({}) instanceof LocalImageStorage);
  assert.ok(
    createImageStorageFromEnv({ STORAGE_DRIVER: 'local' }) instanceof
      LocalImageStorage,
  );
  assert.ok(
    createImageStorageFromEnv({
      STORAGE_DRIVER: 's3',
      S3_BUCKET: 'test-bucket',
    }) instanceof S3ImageStorage,
  );
  assert.throws(
    () => createImageStorageFromEnv({ STORAGE_DRIVER: 'ftp' }),
    /no soportado/,
  );
});

test('publicationController usa el adaptador activo al crear, actualizar y eliminar', async () => {
  const objects = new Map();

  class MemoryStorage extends BaseImageStorage {
    resolveUrl(key) {
      return `https://cdn.example.test/uploads/${key}`;
    }

    async save({ buffer, key, contentType }) {
      objects.set(key, { buffer, contentType });
      return { key, url: this.resolveUrl(key) };
    }

    async delete(imageUrlOrKey) {
      const key = String(imageUrlOrKey).split('/').pop();
      objects.delete(key);
    }
  }

  setImageStorage(new MemoryStorage());

  const createForm = new FormData();
  createForm.append('categoryId', String(category.id));
  createForm.append('type', 'dish');
  createForm.append('title', `Plato S3 ${suffix}`);
  createForm.append(
    'description',
    'Descripción válida para probar adaptador externo de imágenes.',
  );
  createForm.append(
    'image',
    new Blob([PNG_1X1], { type: 'image/png' }),
    'arepa.png',
  );

  const createRes = await fetch(`${baseUrl}/publications`, {
    method: 'POST',
    headers: { cookie },
    body: createForm,
    redirect: 'manual',
  });
  assert.equal(createRes.status, 302);
  assert.equal(objects.size, 1);

  const pub = await Publication.findOne({
    where: { userId: user.id, title: `Plato S3 ${suffix}` },
  });
  assert.ok(pub);
  assert.match(pub.imageUrl, /^https:\/\/cdn\.example\.test\/uploads\/.+\.png$/);

  const firstKey = [...objects.keys()][0];

  // Actualizar imagen reemplaza el objeto anterior en el storage
  const editForm = new FormData();
  editForm.append('categoryId', String(category.id));
  editForm.append('type', 'dish');
  editForm.append('title', `Plato S3 actualizado ${suffix}`);
  editForm.append(
    'description',
    'Descripción válida actualizada para probar reemplazo de imagen.',
  );
  editForm.append(
    'image',
    new Blob([PNG_1X1], { type: 'image/png' }),
    'tamal.png',
  );

  const editRes = await fetch(`${baseUrl}/publications/${pub.id}/edit`, {
    method: 'POST',
    headers: { cookie },
    body: editForm,
    redirect: 'manual',
  });
  assert.equal(editRes.status, 302);
  assert.equal(objects.has(firstKey), false);
  assert.equal(objects.size, 1);

  // Eliminar publicación limpia el objeto en el storage
  const delRes = await fetch(`${baseUrl}/publications/${pub.id}/delete`, {
    method: 'POST',
    headers: { cookie },
    redirect: 'manual',
  });
  assert.equal(delRes.status, 302);
  assert.equal(objects.size, 0);

  setImageStorage(originalStorage);
});

test('migrateLocalImagesToS3 sube imágenes locales existentes y actualiza imageUrl en BD', async () => {
  const migrationDir = path.join(tempDir, 'migrate-uploads');
  await fs.mkdir(migrationDir, { recursive: true });

  const fileA = `mig-a-${suffix}.png`;
  const fileB = `mig-b-${suffix}.png`;
  await fs.writeFile(path.join(migrationDir, fileA), PNG_1X1);
  await fs.writeFile(path.join(migrationDir, fileB), PNG_1X1);

  const pubA = await Publication.create({
    userId: user.id,
    categoryId: category.id,
    type: 'dish',
    title: `Migrar A ${suffix}`,
    description: 'Publicación local A lista para migrar a almacenamiento S3.',
    imageUrl: `/uploads/${fileA}`,
  });

  const pubB = await Publication.create({
    userId: user.id,
    categoryId: category.id,
    type: 'dish',
    title: `Migrar B ${suffix}`,
    description: 'Publicación local B lista para migrar a almacenamiento S3.',
    imageUrl: `/uploads/${fileB}`,
  });

  const uploaded = [];
  const fakeS3 = new S3ImageStorage({
    bucket: 'vive-zarzal-prod',
    publicUrl: 'https://cdn.vivezarzal.co',
    client: {
      async send(cmd) {
        uploaded.push(cmd.input);
        return {};
      },
    },
  });

  const stats = await migrateLocalImagesToS3({
    uploadsDir: migrationDir,
    storage: fakeS3,
    deleteLocalAfter: true,
    logger: { log: () => {}, warn: () => {}, error: () => {} },
  });

  assert.equal(stats.migrated, 2);
  assert.equal(stats.failed, 0);
  assert.equal(uploaded.length, 2);

  await pubA.reload();
  await pubB.reload();
  assert.equal(pubA.imageUrl, `https://cdn.vivezarzal.co/uploads/${fileA}`);
  assert.equal(pubB.imageUrl, `https://cdn.vivezarzal.co/uploads/${fileB}`);

  await assert.rejects(fs.stat(path.join(migrationDir, fileA)), /ENOENT/);
});
