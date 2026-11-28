import type { Request, Response, NextFunction } from 'express';
import { config } from '../config/environment.js';

export function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  res.vary('Origin');

  if (origin && !config.allowedOrigins.includes(origin)) {
    if (req.method === 'OPTIONS') {
      res.status(403).json({ error: 'Origin is not allowed', code: 'FORBIDDEN' });
      return;
    }
    // Other disallowed cross-origin requests cannot read the response in browsers.
    return next();
  }

  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
    res.status(204).end();
    return;
  }
  next();
}
