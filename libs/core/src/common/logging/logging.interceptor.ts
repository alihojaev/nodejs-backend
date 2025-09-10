import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

function maskSensitive(input: any): any {
  if (!input || typeof input !== 'object') return input;
  const cloned = Array.isArray(input) ? [...input] : { ...input };
  const keysToMask = ['password', 'passwordHash', 'token', 'refreshToken'];
  for (const key of Object.keys(cloned)) {
    if (keysToMask.includes(key)) cloned[key] = '***';
    else if (typeof cloned[key] === 'object') cloned[key] = maskSensitive(cloned[key]);
  }
  return cloned;
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const method = req.method;
    const url = req.originalUrl || req.url;
    const cid = req.correlationId || req.headers['x-correlation-id'];
    const start = Date.now();
    const bodyMasked = maskSensitive(req.body);
    console.log(`[REQ] ${method} ${url} cid=${cid}`, bodyMasked);
    return next.handle().pipe(
      tap((data) => {
        const ms = Date.now() - start;
        console.log(`[RES] ${method} ${url} ${ms}ms cid=${cid}`, maskSensitive(data));
      }),
    );
  }
}


