import { City, Country, Department } from '../db/models/index.js';
import { firstError, locationSchema } from '../schemas/index.js';

const MAX_DB_ID = 2147483647;
const BY_NAME = [['name', 'ASC']];

// Convierte un valor de la URL o del formulario en un id válido (entero > 0
// que cabe en INTEGER de PostgreSQL). Devuelve null si no lo es.
export const toId = (value) => {
  const text = String(value ?? '').trim();

  if (!/^\d+$/.test(text)) {
    return null;
  }

  const id = Number(text);

  return id > 0 && id <= MAX_DB_ID ? id : null;
};

export const findCountries = () =>
  Country.findAll({ attributes: ['id', 'name'], order: BY_NAME, raw: true });

export const findDepartments = (countryId) =>
  Department.findAll({
    where: { countryId },
    attributes: ['id', 'name'],
    order: BY_NAME,
    raw: true,
  });

export const findCities = (departmentId) =>
  City.findAll({
    where: { departmentId },
    attributes: ['id', 'name'],
    order: BY_NAME,
    raw: true,
  });

// Valida que país, departamento y ciudad existan y encajen entre sí
// (la ciudad es del departamento y el departamento es del país).
// Devuelve { error, value }: error es un mensaje en español o null.
export const validateLocationSelection = async (input) => {
  const { error, value } = locationSchema.validate(input, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return { error: firstError(error), value: null };
  }

  const city = await City.findByPk(value.cityId, {
    attributes: ['id', 'departmentId'],
    include: [
      {
        model: Department,
        as: 'department',
        attributes: ['id', 'countryId'],
      },
    ],
  });

  if (!city) {
    return { error: 'La ciudad seleccionada no existe.', value: null };
  }

  if (city.departmentId !== value.departmentId) {
    return {
      error: 'La ciudad no pertenece al departamento seleccionado.',
      value: null,
    };
  }

  if (city.department.countryId !== value.countryId) {
    return {
      error: 'El departamento no pertenece al país seleccionado.',
      value: null,
    };
  }

  return { error: null, value };
};

// Datos para pintar los selects desde el servidor (vista parcial
// partials/locationSelects). Solo carga los departamentos del país elegido y
// las ciudades del departamento elegido; si la selección no es coherente,
// descarta lo que sobra (cambiar el país limpia departamento y ciudad).
export const getLocationFormData = async (selected = {}) => {
  const countries = await findCountries();

  let countryId = toId(selected.countryId);
  let departmentId = toId(selected.departmentId);
  let cityId = toId(selected.cityId);

  if (!countries.some((country) => country.id === countryId)) {
    countryId = null;
  }

  const departments = countryId ? await findDepartments(countryId) : [];

  if (!departments.some((department) => department.id === departmentId)) {
    departmentId = null;
  }

  const cities = departmentId ? await findCities(departmentId) : [];

  if (!cities.some((city) => city.id === cityId)) {
    cityId = null;
  }

  return {
    countries,
    departments,
    cities,
    selected: { countryId, departmentId, cityId },
  };
};

// Sin JavaScript, el botón "Actualizar" del formulario reenvía los datos solo
// para recargar los selects; el controlador debe volver a pintar el formulario
// sin guardar nada.
export const isLocationRefresh = (body) => Boolean(body?.locationRefresh);
