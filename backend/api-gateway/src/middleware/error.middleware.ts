import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ApiError } from '@travelx/contracts';

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (res.headersSent) return;

  if ((err as { type?: string } | null)?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body is too large', code: 'PAYLOAD_TOO_LARGE' });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.status).json({
      error: err.message,
      code: err.code,
      details: err.details
    });
    return;
  }

  console.error('[api-gateway] Unhandled error:', err);
  res.status(500).json({
    error: 'API Gateway internal error',
    code: 'INTERNAL_ERROR'
  });
};

