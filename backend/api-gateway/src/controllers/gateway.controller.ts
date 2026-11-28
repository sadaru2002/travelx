import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError, Principal } from '@travelx/contracts';
import { config } from '../config/environment.js';
import { routeRegistry, RouteRegistry } from '../repositories/route.registry.js';
import { relayService, RelayService } from '../services/relay.service.js';

export class GatewayController {
  constructor(
    private registry: RouteRegistry = routeRegistry,
    private relay: RelayService = relayService
  ) {}

  private getCookieOptions() {
    return {
      httpOnly: true,
      secure: config.cookieSecure,
      sameSite: 'lax' as const,
      path: '/api',
      maxAge: 8 * 60 * 60 * 1000 // 8 hours
    };
  }

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const targetUrl = `${config.services.auth}/auth/login`;
      const result = await this.relay.relayRequest(targetUrl, 'POST', req.body);

      if (result.status >= 400) {
        res.status(result.status).json(result.data);
        return;
      }

      const { token, user } = result.data as { token: string; user: unknown };
      res.cookie('travelx_access', token, this.getCookieOptions()).json({ user });
    } catch (err) {
      next(err);
    }
  };

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const targetUrl = `${config.services.auth}/auth/register`;
      const result = await this.relay.relayRequest(targetUrl, 'POST', req.body);

      if (result.status >= 400) {
        res.status(result.status).json(result.data);
        return;
      }

      const { token, user } = result.data as { token: string; user: unknown };
      res.cookie('travelx_access', token, this.getCookieOptions()).status(201).json({ user });
    } catch (err) {
      next(err);
    }
  };

  logout = (_req: Request, res: Response): void => {
    res.clearCookie('travelx_access', {
      path: '/api',
      httpOnly: true,
      secure: config.cookieSecure,
      sameSite: 'lax'
    }).json({ ok: true });
  };

  relayGeneric = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const fullPath = req.path.startsWith('/api/') ? req.path : `/api${req.path}`;
      const route = this.registry.findMatchingRoute(fullPath);

      if (!route) {
        throw ApiError.notFound(`No microservice route configured for path: ${fullPath}`);
      }

      // Check for token in cookie OR authorization header
      let token = req.cookies?.travelx_access as string | undefined;
      const authHeader = req.headers.authorization;
      if (!token && authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }

      if (token) {
        try {
          jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) as Principal;
        } catch {
          throw ApiError.unauthorized('Session has expired or is invalid. Please log in again.');
        }
      }

      const remainingPath = fullPath.slice(route.prefix.length);
      const queryString = req.originalUrl.includes('?')
        ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
        : '';
      const targetUrl = `${route.targetBaseUrl}${route.pathRewrite}${remainingPath}${queryString}`;

      const result = await this.relay.relayRequest(
        targetUrl,
        req.method,
        ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
        token
      );

      res.status(result.status).json(result.data);
    } catch (err) {
      next(err);
    }
  };
}

export const gatewayController = new GatewayController();

