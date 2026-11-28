import { ApiError } from './errors.js';

export interface InternalFetchOptions {
  method?: string;
  body?: unknown;
  serviceKey?: string;
  timeoutMs?: number;
}

export async function internalFetch<T>(
  url: string,
  options: InternalFetchOptions = {}
): Promise<T> {
  const { method = 'GET', body, serviceKey = process.env.SERVICE_KEY, timeoutMs = 8000 } = options;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(serviceKey ? { 'x-service-key': serviceKey } : {})
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch {
    // Keep internal service addresses/transport details out of public error responses.
    throw ApiError.serviceUnavailable('A dependent service is temporarily unavailable');
  }

  const contentType = response.headers.get('content-type') ?? '';
  const result: unknown = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const upstream = result && typeof result === 'object' ? result as { error?: unknown } : null;
    const message = typeof upstream?.error === 'string'
      ? upstream.error : 'Dependent service rejected the request';
    if ([400, 401, 403, 404, 409, 422].includes(response.status)) {
      const codes = { 400: 'BAD_REQUEST', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN',
        404: 'NOT_FOUND', 409: 'CONFLICT', 422: 'UNPROCESSABLE_ENTITY' } as const;
      throw new ApiError(response.status, message, codes[response.status as keyof typeof codes]);
    }
    throw ApiError.serviceUnavailable('A dependent service is temporarily unavailable');
  }
  if (result === null) {
    throw ApiError.serviceUnavailable('Dependent service returned an invalid response');
  }
  return result as T;
}
