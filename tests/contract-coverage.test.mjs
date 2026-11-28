import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const api = {
  auth: 'backend/auth-service/src/routes/auth.routes.ts',
  tours: 'backend/tour-service/src/routes/tour.routes.ts',
  availability: 'backend/availability-service/src/routes/availability.routes.ts',
  bookings: 'backend/booking-service/src/routes/booking.routes.ts',
  notifications: 'backend/notification-service/src/routes/notification.routes.ts'
};
const gateway = source('backend/api-gateway/src/repositories/route.registry.ts');

// Route-level contract assertions. These do not replace live HTTP integration tests.
const contract = [
  ['auth','post', '/login', '/auth/login', 'authService'],
  ['auth','post', '/register', '/auth/register', 'authService'],
  ['auth','get', '/me', '/auth/me', 'authService'],
  ['auth','get', '/operators/pending', '/auth/operators/pending', 'authService'],
  ['auth','post', '/operators/:id/approve', '/auth/operators/', 'authService'],
  ['tours','get', '/tours', '/tours', 'tourService'],
  ['tours','get', '/tours/:id', '/tours/', 'tourService'],
  ['tours','get', '/operator/tours', '/operator/tours', 'tourService'],
  ['tours','post', '/operator/tours', '/operator/tours', 'tourService'],
  ['tours','post', '/operator/tours/:id/publish', '/operator/tours/', 'tourService'],
  ['availability','get', '/departures', '/departures?', 'tourService'],
  ['availability','get', '/operator/departures', '/operator/departures?', 'tourService'],
  ['availability','post', '/operator/departures', '/operator/departures', 'tourService'],
  ['bookings','post', '/', '/bookings', 'bookingService'],
  ['bookings','get', '/mine', '/bookings/mine', 'bookingService'],
  ['bookings','get', '/operator', '/bookings/operator', 'bookingService'],
  ['bookings','post', '/:id/decision', '/bookings/', 'bookingService'],
  ['bookings','post', '/:id/cancel', '/bookings/', 'bookingService'],
  ['notifications','get', '/', '/notifications', 'notificationService'],
  ['notifications','post', '/:id/read', '/notifications/', 'notificationService']
];
const serviceFile = {
  authService: 'authService.ts',
  tourService: 'tourService.ts',
  bookingService: 'bookingService.ts',
  notificationService: 'notificationService.ts'
};

describe('Frontend / gateway / backend route coverage (static)', () => {
  for (const [group, method, path, clientPath, client] of contract) {
    it(`${method.toUpperCase()} ${group}:${path} is used by the frontend`, () => {
      const backend = source(api[group]);
      assert.ok(backend.includes(`.${method}('${path}'`), `Missing backend ${group} ${method} ${path}`);
      const frontend = source(`frontend/src/services/${serviceFile[client]}`);
      assert.ok(frontend.includes(clientPath), `Missing frontend ${clientPath}`);
    });
  }
  it('gateway covers every public service family', () => {
    for (const prefix of ['/api/auth', '/api/tours', '/api/operator/tours', '/api/departures', '/api/operator/departures', '/api/bookings', '/api/notifications']) {
      assert.ok(gateway.includes(`prefix: '${prefix}'`), `Gateway missing ${prefix}`);
    }
  });
  it('cookie-authenticated requests use same-origin gateway, with no bearer token persisted', () => {
    const client = source('frontend/src/services/apiClient.ts');
    assert.ok(client.includes("credentials: 'include'"));
    assert.ok(client.includes('VITE_API_BASE_URL'));
    assert.ok(!client.includes('localStorage'));
  });
  it('publish validation requires an upcoming departure', () => {
    assert.ok(source('backend/tour-service/src/services/tour.service.ts').includes('has-departures'));
    assert.ok(source('backend/availability-service/src/routes/internal.routes.ts').includes('has-departures'));
  });
});
