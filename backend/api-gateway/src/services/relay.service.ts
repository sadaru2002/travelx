import { ApiError } from '@travelx/contracts';
import { gatewayEventEmitter } from '../events/gateway.events.js';

export interface RelayResult {
  status: number;
  data: unknown;
}

export class RelayService {
  async relayRequest(
    targetUrl: string,
    method: string,
    body: unknown,
    token?: string
  ): Promise<RelayResult> {
    const startTime = Date.now();
    let response: Response;

    try {
      response = await fetch(targetUrl, {
        method,
        signal: AbortSignal.timeout(20000),
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        ...(body === undefined || ['GET', 'HEAD'].includes(method)
          ? {}
          : { body: JSON.stringify(body) })
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[api-gateway] Upstream request failed:', msg);
      throw ApiError.serviceUnavailable('A required service is temporarily unavailable. Please try again.');
    }

    const durationMs = Date.now() - startTime;
    gatewayEventEmitter.emitMetric({
      method,
      path: targetUrl,
      targetService: targetUrl,
      statusCode: response.status,
      durationMs
    });

    const data = response.status === 204 ? null : await response.json().catch(() => ({}));
    return { status: response.status, data };
  }
}

export const relayService = new RelayService();

