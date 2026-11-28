import { describe, it, expect } from 'vitest';
import { RouteRegistry } from '../repositories/route.registry.js';

describe('Gateway Route Registry Tests', () => {
  const registry = new RouteRegistry();

  it('matches tours path to catalog service', () => {
    const route = registry.findMatchingRoute('/api/tours');
    expect(route).toBeDefined();
    expect(route?.prefix).toBe('/api/tours');
  });

  it('matches bookings path to booking service', () => {
    const route = registry.findMatchingRoute('/api/bookings/mine');
    expect(route).toBeDefined();
    expect(route?.prefix).toBe('/api/bookings');
  });

  it('matches departures path to availability service', () => {
    const route = registry.findMatchingRoute('/api/departures');
    expect(route).toBeDefined();
    expect(route?.prefix).toBe('/api/departures');
  });

  it('returns undefined for unmatched route', () => {
    const route = registry.findMatchingRoute('/api/unsupported-endpoint');
    expect(route).toBeUndefined();
  });
});

