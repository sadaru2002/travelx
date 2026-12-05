import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ApiError } from '@travelx/contracts';

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (res.headersSent) return;

  if (err instanceof ApiError) {
    res.status(err.status).json({
      error: err.message,
      code: err.code,
      details: err.details
    });
    return;
  }

  const issue = err as { name?: string; type?: string; status?: number; message?: string } | null;
  if (issue?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request body is too large', code: 'PAYLOAD_TOO_LARGE' });
    return;
  }
  if (issue?.name === 'CastError' || issue?.name === 'ValidationError' ||
    (err instanceof SyntaxError && issue?.status === 400)) {
    res.status(400).json({ error: 'Invalid request data or resource identifier', code: 'BAD_REQUEST' });
    return;
  }

  console.error('[tour-service] Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR'
  });
};

