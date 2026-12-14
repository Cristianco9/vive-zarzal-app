import { Router } from 'express';
import {
  listCities,
  listCountries,
  listDepartments,
} from '../controllers/locationController.js';

export const locationRouter = Router();

// Catálogo público de solo lectura: lo usan los formularios en cascada,
// incluido el de registro, donde todavía no hay sesión.
locationRouter.get('/api/countries', listCountries);
locationRouter.get('/api/countries/:id/departments', listDepartments);
locationRouter.get('/api/departments/:id/cities', listCities);
