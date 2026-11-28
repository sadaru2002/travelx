import { config } from '../config/environment.js';
import { GatewayRoute } from '../models/gateway.types.js';

export class RouteRegistry {
  private routes: GatewayRoute[] = [
    { prefix: '/api/auth', targetBaseUrl: config.services.auth, pathRewrite: '/auth' },
    { prefix: '/api/tours', targetBaseUrl: config.services.tour, pathRewrite: '/tours' },
    { prefix: '/api/operator/tours', targetBaseUrl: config.services.tour, pathRewrite: '/operator/tours' },
    { prefix: '/api/departures', targetBaseUrl: config.services.availability, pathRewrite: '/departures' },
    { prefix: '/api/operator/departures', targetBaseUrl: config.services.availability, pathRewrite: '/operator/departures' },
    { prefix: '/api/bookings', targetBaseUrl: config.services.booking, pathRewrite: '/bookings' },
    { prefix: '/api/notifications', targetBaseUrl: config.services.notification, pathRewrite: '/notifications' }
  ];

  findMatchingRoute(path: string): GatewayRoute | undefined {
    return this.routes.find(
      (route) => path === route.prefix || path.startsWith(`${route.prefix}/`)
    );
  }

  getAllRoutes(): GatewayRoute[] {
    return [...this.routes];
  }
}

export const routeRegistry = new RouteRegistry();

