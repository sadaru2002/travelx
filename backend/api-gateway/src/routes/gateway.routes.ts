import { Router } from 'express';
import { gatewayController } from '../controllers/gateway.controller.js';
import { validateSafeUrl } from '../validators/gateway.validator.js';

export const gatewayRouter = Router();

// Dedicated auth session routes (manages HTTP-only cookie)
gatewayRouter.post('/auth/login', validateSafeUrl, gatewayController.login);
gatewayRouter.post('/auth/register', validateSafeUrl, gatewayController.register);
gatewayRouter.post('/auth/logout', gatewayController.logout);

// Catch-all routing to microservices
gatewayRouter.use(validateSafeUrl, gatewayController.relayGeneric);

