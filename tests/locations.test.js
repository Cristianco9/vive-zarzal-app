import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import { City, Country, Department } from '../src/db/models/index.js';
import {
  getLocationFormData,
  isLocationRefresh,
  validateLocationSelection,
} from '../src/utils/locations.js';

let server;
let baseUrl;
let colombia;
let ecuador;
let valle;
let antioquia;
let pichincha;
let zarzal;
let medellin;

const getJson = async (path, headers = {}) => {
  const response = await fetch(`${baseUrl}${path}`, { headers });

  return { response, body: await response.json() };
};

const names = (items) => items.map((item) => item.name);

before(async () => {
  await sequelize.authenticate();

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  colombia = await Country.findOne({ where: { iso2: 'CO' } });
  ecuador = await Country.findOne({ where: { iso2: 'EC' } });
  assert.ok(
    colombia && ecuador,
    'No hay países. Ejecuta "npm run migrations:run" y "npm run seeds:run".'
  );

  valle = await Department.findOne({
    where: { countryId: colombia.id, name: 'Valle del Cauca' },
  });
  antioquia = await Department.findOne({
    where: { countryId: colombia.id, name: 'Antioquia' },
  });
  pichincha = await Department.findOne({
    where: { countryId: ecuador.id, name: 'Pichincha' },
  });
  assert.ok(valle && antioquia && pichincha, 'Faltan departamentos de prueba.');

  zarzal = await City.findOne({
    where: { departmentId: valle.id, name: 'Zarzal' },
  });
  medellin = await City.findOne({
    where: { departmentId: antioquia.id, name: 'Medellín' },
  });
  assert.ok(zarzal && medellin, 'Faltan ciudades de prueba.');
});

after(async () => {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

// --- Endpoints JSON ---------------------------------------------------------

test('GET /api/countries lista los países sin necesidad de sesión', async () => {
  const { response, body } = await getJson('/api/countries');

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.ok(Array.isArray(body));
  assert.deepEqual(Object.keys(body[0]).sort(), ['id', 'name']);

  const list = names(body);
  assert.ok(list.includes('Colombia'));
  assert.ok(list.includes('Ecuador'));
  assert.ok(list.indexOf('Colombia') < list.indexOf('Venezuela'));
});

test('GET /api/countries/:id/departments solo trae los de ese país', async () => {
  const { response, body } = await getJson(
    `/api/countries/${colombia.id}/departments`
  );

  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(body[0]).sort(), ['id', 'name']);
  assert.ok(names(body).includes('Valle del Cauca'));
  assert.ok(names(body).includes('Antioquia'));
  assert.ok(!names(body).includes('Pichincha'));

  const ecuadorBody = (
    await getJson(`/api/countries/${ecuador.id}/departments`)
  ).body;
  assert.ok(names(ecuadorBody).includes('Pichincha'));
  assert.ok(!names(ecuadorBody).includes('Valle del Cauca'));
});

test('GET /api/departments/:id/cities solo trae las de ese departamento', async () => {
  const { response, body } = await getJson(`/api/departments/${valle.id}/cities`);

  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(body[0]).sort(), ['id', 'name']);
  assert.ok(names(body).includes('Zarzal'));
  assert.ok(!names(body).includes('Medellín'));
});

test('un id mal formado responde 400 en JSON', async () => {
  const ids = ['abc', '0', '-1', '1.5', '99999999999'];

  for (const id of ids) {
    for (const path of [
      `/api/countries/${id}/departments`,
      `/api/departments/${id}/cities`,
    ]) {
      const { response, body } = await getJson(path);

      assert.equal(response.status, 400, path);
      assert.ok(body.error, path);
    }
  }
});

test('un país o departamento inexistente responde 404 en JSON', async () => {
  const country = await getJson('/api/countries/99999999/departments');
  const department = await getJson('/api/departments/99999999/cities');

  assert.equal(country.response.status, 404);
  assert.match(country.body.error, /País no encontrado/);
  assert.equal(department.response.status, 404);
  assert.match(department.body.error, /Departamento no encontrado/);
});

test('los errores de la API son JSON aunque el cliente acepte HTML', async () => {
  const { response, body } = await getJson('/api/countries/99999999/departments', {
    accept: 'text/html',
  });

  assert.equal(response.status, 404);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.ok(body.error);
});

// --- Validación de coherencia en servidor -----------------------------------

test('una combinación coherente es válida (acepta ids como texto)', async () => {
  const result = await validateLocationSelection({
    countryId: String(colombia.id),
    departmentId: String(valle.id),
    cityId: String(zarzal.id),
    bio: 'campo ajeno al formulario de ubicación',
  });

  assert.equal(result.error, null);
  assert.deepEqual(result.value, {
    countryId: colombia.id,
    departmentId: valle.id,
    cityId: zarzal.id,
  });
});

test('rechaza una ciudad que no es del departamento elegido', async () => {
  const result = await validateLocationSelection({
    countryId: colombia.id,
    departmentId: valle.id,
    cityId: medellin.id,
  });

  assert.match(result.error, /La ciudad no pertenece al departamento/);
  assert.equal(result.value, null);
});

test('rechaza un departamento que no es del país elegido', async () => {
  const result = await validateLocationSelection({
    countryId: ecuador.id,
    departmentId: valle.id,
    cityId: zarzal.id,
  });

  assert.match(result.error, /El departamento no pertenece al país/);
  assert.equal(result.value, null);
});

test('rechaza ids inexistentes, vacíos o mal formados', async () => {
  const missingCity = await validateLocationSelection({
    countryId: colombia.id,
    departmentId: valle.id,
    cityId: 99999999,
  });
  assert.match(missingCity.error, /La ciudad seleccionada no existe/);

  const empty = await validateLocationSelection({
    countryId: '',
    departmentId: '',
    cityId: '',
  });
  assert.match(empty.error, /Selecciona un país/);

  const onlyCountry = await validateLocationSelection({
    countryId: colombia.id,
  });
  assert.match(onlyCountry.error, /Selecciona un departamento/);

  const decimal = await validateLocationSelection({
    countryId: '1.5',
    departmentId: valle.id,
    cityId: zarzal.id,
  });
  assert.match(decimal.error, /Selecciona un país/);
});

// --- Datos para pintar los selects desde el servidor ------------------------

test('getLocationFormData conserva una selección coherente', async () => {
  const data = await getLocationFormData({
    countryId: String(colombia.id),
    departmentId: String(valle.id),
    cityId: String(zarzal.id),
  });

  assert.deepEqual(data.selected, {
    countryId: colombia.id,
    departmentId: valle.id,
    cityId: zarzal.id,
  });
  assert.ok(names(data.countries).includes('Colombia'));
  assert.ok(names(data.departments).includes('Valle del Cauca'));
  assert.ok(names(data.cities).includes('Zarzal'));
});

test('cambiar el país limpia departamento y ciudad', async () => {
  const data = await getLocationFormData({
    countryId: ecuador.id,
    departmentId: valle.id,
    cityId: zarzal.id,
  });

  assert.equal(data.selected.countryId, ecuador.id);
  assert.equal(data.selected.departmentId, null);
  assert.equal(data.selected.cityId, null);
  assert.ok(names(data.departments).includes('Pichincha'));
  assert.deepEqual(data.cities, []);
});

test('cambiar el departamento limpia la ciudad', async () => {
  const data = await getLocationFormData({
    countryId: colombia.id,
    departmentId: antioquia.id,
    cityId: zarzal.id,
  });

  assert.equal(data.selected.departmentId, antioquia.id);
  assert.equal(data.selected.cityId, null);
  assert.ok(names(data.cities).includes('Medellín'));
  assert.ok(!names(data.cities).includes('Zarzal'));
});

test('sin selección solo ofrece países', async () => {
  const data = await getLocationFormData({});

  assert.ok(data.countries.length > 0);
  assert.deepEqual(data.departments, []);
  assert.deepEqual(data.cities, []);
  assert.deepEqual(data.selected, {
    countryId: null,
    departmentId: null,
    cityId: null,
  });
});

test('isLocationRefresh detecta el botón de actualizar sin JavaScript', () => {
  assert.equal(isLocationRefresh({ locationRefresh: '1' }), true);
  assert.equal(isLocationRefresh({}), false);
  assert.equal(isLocationRefresh(undefined), false);
});
