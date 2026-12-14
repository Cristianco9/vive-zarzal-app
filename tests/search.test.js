import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { sequelize } from '../src/libraries/DBConnection.js';
import {
  Category,
  Publication,
  Role,
  Tag,
  User,
} from '../src/db/models/index.js';

const suffix = Date.now().toString().slice(-9);

let server;
let baseUrl;
let author;
let primaryCategory;
let secondaryCategory;
let sampleTag;
const createdPublicationIds = [];

const get = (route) => fetch(`${baseUrl}${route}`, { redirect: 'manual' });

before(async () => {
  await sequelize.authenticate();

  const memberRole = await Role.findOne({ where: { slug: 'member' } });
  const categories = await Category.findAll({ order: [['id', 'ASC']], limit: 2 });
  assert.ok(memberRole && categories.length >= 2, 'Faltan catálogos iniciales.');

  [primaryCategory, secondaryCategory] = categories;

  author = await User.create({
    firstName: 'Buscador',
    lastName: 'Prueba',
    username: `search_user_${suffix}`,
    email: `search_${suffix}@example.com`,
    password: 'no-se-usa-en-estas-pruebas',
  });
  await author.addRole(memberRole);

  sampleTag = await Tag.create({
    name: `EtiquetaBusqueda${suffix}`,
    slug: `etiqueta-busqueda-${suffix}`,
  });

  const fixtures = [
    {
      categoryId: primaryCategory.id,
      type: 'dish',
      title: `Sancocho zarzaleño único ${suffix}`,
      description: 'Caldo tradicional preparado en fogón de leña.',
      ingredients: null,
      instructions: null,
      withTag: true,
    },
    {
      categoryId: secondaryCategory.id,
      type: 'dish',
      title: `Plato casero ${suffix}`,
      description: 'Contiene ahogado vallecaucano con cebolla larga.',
      ingredients: null,
      instructions: null,
    },
    {
      categoryId: primaryCategory.id,
      type: 'recipe',
      title: `Receta especial ${suffix}`,
      description: 'Preparación rápida de la tarde.',
      ingredients: '2 tazas de harina de maíz, queso costeño rallado y panela',
      instructions: 'Mezclar los ingredientes y dorar en sartén.',
      withTag: true,
    },
    {
      categoryId: primaryCategory.id,
      type: 'dish',
      title: `Oferta 100% artesanal_casera ${suffix}`,
      description: 'Con caracteres especiales literales.',
      ingredients: null,
      instructions: null,
    },
    {
      categoryId: primaryCategory.id,
      type: 'dish',
      title: `Publicación oculta secreta ${suffix}`,
      description: 'No debe aparecer en búsquedas.',
      ingredients: null,
      instructions: null,
      isHidden: true,
    },
  ];

  for (const item of fixtures) {
    const pub = await Publication.create({
      userId: author.id,
      categoryId: item.categoryId,
      type: item.type,
      title: item.title,
      description: item.description,
      ingredients: item.ingredients,
      instructions: item.instructions,
      isHidden: Boolean(item.isHidden),
    });
    if (item.withTag) {
      await pub.setTags([sampleTag]);
    }
    createdPublicationIds.push(pub.id);
  }

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await Publication.destroy({ where: { id: createdPublicationIds } });
  if (sampleTag) {
    await sampleTag.destroy();
  }
  if (author) {
    await author.destroy();
  }

  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
});

test('búsqueda por título, descripción e ingredientes (insensible a mayúsculas)', async () => {
  const byTitle = await get(`/?q=${encodeURIComponent(`ZARZALEÑO ÚNICO ${suffix}`)}`);
  const byTitleHtml = await byTitle.text();
  assert.equal(byTitle.status, 200);
  assert.match(byTitleHtml, new RegExp(`Sancocho zarzaleño único ${suffix}`));
  assert.doesNotMatch(byTitleHtml, new RegExp(`Plato casero ${suffix}`));

  const byDescription = await get(`/?q=${encodeURIComponent(`ahogado vallecaucano`)}`);
  const byDescHtml = await byDescription.text();
  assert.equal(byDescription.status, 200);
  assert.match(byDescHtml, new RegExp(`Plato casero ${suffix}`));

  const byIngredients = await get(`/?q=${encodeURIComponent(`queso costeño rallado`)}`);
  const byIngHtml = await byIngredients.text();
  assert.equal(byIngredients.status, 200);
  assert.match(byIngHtml, new RegExp(`Receta especial ${suffix}`));
});

test('búsqueda sin resultados y exclusión de publicaciones ocultas', async () => {
  const noMatches = await get(`/?q=${encodeURIComponent(`termino_inexistente_xyz_${suffix}`)}`);
  const noMatchesHtml = await noMatches.text();
  assert.equal(noMatches.status, 200);
  assert.match(noMatchesHtml, /No encontramos publicaciones/);

  const hiddenSearch = await get(`/?q=${encodeURIComponent(`oculta secreta ${suffix}`)}`);
  const hiddenHtml = await hiddenSearch.text();
  assert.equal(hiddenSearch.status, 200);
  assert.match(hiddenHtml, /No encontramos publicaciones/);
});

test('escape seguro de comodines (% y _) e intentos de inyección SQL', async () => {
  // Buscar "%" solo debe traer la publicación que contiene literalmente "%",
  // no todas las publicaciones de la base de datos.
  const percentRes = await get(`/?q=${encodeURIComponent(`100% artesanal`)}`);
  const percentHtml = await percentRes.text();
  assert.equal(percentRes.status, 200);
  assert.match(percentHtml, new RegExp(`Oferta 100% artesanal_casera ${suffix}`));
  assert.doesNotMatch(percentHtml, new RegExp(`Sancocho zarzaleño único ${suffix}`));

  // Buscar "_" literal no debe actuar como comodín de un carácter cualquiera.
  const underscoreRes = await get(`/?q=${encodeURIComponent(`artesanal_casera ${suffix}`)}`);
  const underscoreHtml = await underscoreRes.text();
  assert.equal(underscoreRes.status, 200);
  assert.match(underscoreHtml, new RegExp(`Oferta 100% artesanal_casera ${suffix}`));
  assert.doesNotMatch(underscoreHtml, new RegExp(`Plato casero ${suffix}`));

  // Un solo "%" no debe hacer match con registros que no tienen el símbolo "%".
  const singlePercentRes = await get(`/?q=%25`);
  const singlePercentHtml = await singlePercentRes.text();
  assert.equal(singlePercentRes.status, 200);
  assert.doesNotMatch(singlePercentHtml, new RegExp(`Sancocho zarzaleño único ${suffix}`));

  // Entrada maliciosa con comillas y SQL no rompe la consulta.
  const sqliRes = await get(`/?q=${encodeURIComponent(`' OR 1=1; DROP TABLE publications; --`)}`);
  assert.equal(sqliRes.status, 200);
});

test('combinación con filtros de categoría, etiqueta y paginación', async () => {
  const inPrimaryCat = await get(
    `/categories/${primaryCategory.slug}?q=${encodeURIComponent(suffix)}`
  );
  const inPrimaryHtml = await inPrimaryCat.text();
  assert.equal(inPrimaryCat.status, 200);
  assert.match(inPrimaryHtml, new RegExp(`Sancocho zarzaleño único ${suffix}`));
  assert.doesNotMatch(inPrimaryHtml, new RegExp(`Plato casero ${suffix}`));

  const inTag = await get(
    `/tags/${sampleTag.slug}?q=${encodeURIComponent('Receta especial')}`
  );
  const inTagHtml = await inTag.text();
  assert.equal(inTag.status, 200);
  assert.match(inTagHtml, new RegExp(`Receta especial ${suffix}`));
  assert.doesNotMatch(inTagHtml, new RegExp(`Sancocho zarzaleño único ${suffix}`));

  const paginated = await get(`/?q=${encodeURIComponent(suffix)}&limit=2&page=2`);
  const paginatedHtml = await paginated.text();
  assert.equal(paginated.status, 200);
  assert.match(paginatedHtml, new RegExp(`q=${suffix}`));
});
