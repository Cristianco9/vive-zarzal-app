import { Country, Department } from '../db/models/index.js';
import {
  findCities,
  findCountries,
  findDepartments,
  toId,
} from '../utils/locations.js';

// Estos endpoints son JSON: responden JSON también en los errores, sin pasar
// por el manejador global (que devolvería HTML si el cliente acepta text/html).
const invalidId = (res) =>
  res.status(400).json({ error: 'El identificador no es válido.' });

const notFound = (res, message) => res.status(404).json({ error: message });

export const listCountries = async (req, res) => {
  return res.json(await findCountries());
};

export const listDepartments = async (req, res) => {
  const countryId = toId(req.params.id);

  if (!countryId) {
    return invalidId(res);
  }

  const country = await Country.findByPk(countryId, { attributes: ['id'] });

  if (!country) {
    return notFound(res, 'País no encontrado.');
  }

  return res.json(await findDepartments(countryId));
};

export const listCities = async (req, res) => {
  const departmentId = toId(req.params.id);

  if (!departmentId) {
    return invalidId(res);
  }

  const department = await Department.findByPk(departmentId, {
    attributes: ['id'],
  });

  if (!department) {
    return notFound(res, 'Departamento no encontrado.');
  }

  return res.json(await findCities(departmentId));
};
