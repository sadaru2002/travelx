import { ApiError } from './errors.js';

/** Validate Mongo identifiers before any Mongoose query can throw a CastError. */
export function assertObjectId(value: string, label = 'Resource ID'): string {
  if (!/^[0-9a-fA-F]{24}$/.test(value)) {
    throw ApiError.badRequest(`Invalid ${label.toLowerCase()}`);
  }
  return value;
}
