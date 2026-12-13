import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { shouldSeedDemo } = require('../src/db/seedMode.cjs');

const seedersDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../src/db/seeders'
);
const seederFiles = fs
  .readdirSync(seedersDir)
  .filter((file) => file.endsWith('.cjs'));
const demoFiles = seederFiles.filter((file) => file.includes('-demo-'));

const originalNodeEnv = process.env.NODE_ENV;
const originalSeedDemo = process.env.SEED_DEMO;

const restore = (name, value) => {
  if (value === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = value;
  }
};

// Si el seeder toca la base de datos, esta conexión falsa lo delata.
const forbiddenQueryInterface = new Proxy(
  {},
  {
    get() {
      throw new Error('El seeder tocó la base de datos.');
    },
  }
);

beforeEach(() => {
  delete process.env.SEED_DEMO;
});

afterEach(() => {
  restore('NODE_ENV', originalNodeEnv);
  restore('SEED_DEMO', originalSeedDemo);
});

test('los seeders de ejemplo se identifican por "-demo-" en el nombre', () => {
  assert.ok(demoFiles.length >= 2, 'Deben existir los seeders de ejemplo');
  assert.ok(seederFiles.length > demoFiles.length, 'Faltan los seeders esenciales');
});

test('solo los seeders de ejemplo usan la guarda de producción', () => {
  seederFiles.forEach((file) => {
    const source = fs.readFileSync(path.join(seedersDir, file), 'utf8');

    assert.equal(
      source.includes('shouldSeedDemo'),
      file.includes('-demo-'),
      `${file}: ${file.includes('-demo-') ? 'debe' : 'no debe'} usar shouldSeedDemo`
    );
  });
});

test('shouldSeedDemo: decide según NODE_ENV y SEED_DEMO', () => {
  ['development', 'test', undefined].forEach((env) => {
    restore('NODE_ENV', env);
    assert.equal(shouldSeedDemo(), true, `NODE_ENV=${env}`);
  });

  process.env.NODE_ENV = 'production';
  assert.equal(shouldSeedDemo(), false);

  process.env.SEED_DEMO = 'false';
  assert.equal(shouldSeedDemo(), false);

  process.env.SEED_DEMO = 'true';
  assert.equal(shouldSeedDemo(), true);
});

test('en producción los seeders de ejemplo no tocan la base de datos', async () => {
  process.env.NODE_ENV = 'production';

  for (const file of demoFiles) {
    const seeder = require(path.join(seedersDir, file));

    await assert.doesNotReject(
      seeder.up(forbiddenQueryInterface),
      `${file} escribió en producción`
    );
  }
});

test('fuera de producción los seeders de ejemplo sí se ejecutan', async () => {
  process.env.NODE_ENV = 'development';

  for (const file of demoFiles) {
    const seeder = require(path.join(seedersDir, file));

    await assert.rejects(
      seeder.up(forbiddenQueryInterface),
      /tocó la base de datos/,
      `${file} no se ejecutó`
    );
  }
});

test('SEED_DEMO=true permite sembrar los de ejemplo también en producción', async () => {
  process.env.NODE_ENV = 'production';
  process.env.SEED_DEMO = 'true';

  for (const file of demoFiles) {
    const seeder = require(path.join(seedersDir, file));

    await assert.rejects(
      seeder.up(forbiddenQueryInterface),
      /tocó la base de datos/,
      `${file} no se ejecutó con SEED_DEMO=true`
    );
  }
});
