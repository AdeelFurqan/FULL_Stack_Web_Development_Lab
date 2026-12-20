import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Response } from 'express';
import { Observable, tap } from 'rxjs';

/** 3. Interceptor: measures handler time and sends it as the X-Response-Time header. */
@Injectable()
export class RequestTimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const res = context.switchToHttp().getResponse<Response>();
    const start = Date.now();
    return next.handle().pipe(tap(() => res.setHeader('X-Response-Time', `${Date.now() - start}ms`)));
  }
}
