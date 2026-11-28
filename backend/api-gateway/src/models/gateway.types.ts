export interface GatewayRoute {
  prefix: string;
  targetBaseUrl: string;
  pathRewrite: string;
  requireAuth?: boolean;
}

