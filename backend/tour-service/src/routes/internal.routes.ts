import { Router } from 'express';
import { tourController } from '../controllers/tour.controller.js';
import { internalOnly } from '../middleware/auth.middleware.js';

export const internalRouter = Router();

internalRouter.get('/tours/:id', internalOnly, tourController.getInternalTour);

