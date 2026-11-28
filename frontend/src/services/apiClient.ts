/** Same-origin /api by default. Can be overridden for separate deployments. */
const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '');

export class ApiClientError extends Error {
  constructor(message: string, public readonly status?: number, public readonly code?: string,
    public readonly details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export async function apiClient<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body != null && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/${endpoint.replace(/^\/+/, '')}`, {
      ...options,
      credentials: 'include',
      headers,
      signal: options.signal ?? AbortSignal.timeout(15000)
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError('Request was cancelled.');
    }
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiClientError('The server took too long to respond. Please try again.');
    }
    throw new ApiClientError('Cannot connect to TravelX right now. Check your connection and try again.');
  }

  const contentType = response.headers.get('content-type') ?? '';
  const payload: unknown = response.status === 204 ? undefined :
    contentType.includes('application/json') ? await response.json().catch(() => undefined) : undefined;
  if (!response.ok) {
    const detail = payload && typeof payload === 'object' ? payload as {
      error?: unknown; code?: unknown; details?: unknown
    } : null;
    if (response.status === 401 && !['/auth/login', '/auth/register'].includes(endpoint)) {
      window.dispatchEvent(new Event('travelx:unauthorized'));
    }
    throw new ApiClientError(
      typeof detail?.error === 'string' ? detail.error : `Request failed (HTTP ${response.status})`,
      response.status,
      typeof detail?.code === 'string' ? detail.code : undefined,
      detail?.details
    );
  }
  if (payload === undefined && response.status !== 204) {
    throw new ApiClientError('The server returned an unexpected response. Please try again.');
  }
  return payload as T;
}
