import { IncomingMessage, ServerResponse } from 'http';
import { randomUUID } from 'crypto';

export const CORRELATION_ID_HEADER = 'x-correlation-id';

export function correlationMiddleware(req: IncomingMessage & { correlationId?: string }, res: ServerResponse, next: () => void) {
  const header = req.headers[CORRELATION_ID_HEADER] as string | undefined;
  const id = header && header.trim().length > 0 ? header : randomUUID();
  req.correlationId = id;
  res.setHeader(CORRELATION_ID_HEADER, id);
  next();
}


