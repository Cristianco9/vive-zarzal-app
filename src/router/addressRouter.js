import { Router } from 'express';
import {
  create,
  list,
  remove,
  setPrimary,
  showCreate,
  showEdit,
  update,
} from '../controllers/addressController.js';
import { requireAuth } from '../middlewares/auth.js';

export const addressRouter = Router();

addressRouter.get('/profile/addresses', requireAuth, list);
addressRouter.get('/profile/addresses/new', requireAuth, showCreate);
addressRouter.post('/profile/addresses', requireAuth, create);
addressRouter.get('/profile/addresses/:id/edit', requireAuth, showEdit);
addressRouter.post('/profile/addresses/:id/edit', requireAuth, update);
addressRouter.post('/profile/addresses/:id/primary', requireAuth, setPrimary);
addressRouter.post('/profile/addresses/:id/delete', requireAuth, remove);
