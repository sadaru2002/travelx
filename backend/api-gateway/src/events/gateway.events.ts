export interface GatewayMetricEvent {
  method: string;
  path: string;
  targetService: string;
  statusCode: number;
  durationMs: number;
}

export class GatewayEventEmitter {
  emitMetric(event: GatewayMetricEvent): void {
    if (event.statusCode >= 400) {
      console.warn(`[gateway:relay] ${event.method} ${event.path} -> ${event.targetService} (${event.statusCode}) in ${event.durationMs}ms`);
    }
  }
}

export const gatewayEventEmitter = new GatewayEventEmitter();

