import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: { role: string };
}

/**
 * 2a. Guard: requires "Authorization: Bearer <token>" and reads the role
 * from the "x-user-role" header. Demo only - not real authentication.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const auth = req.headers.authorization ?? '';

    if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) {
      throw new UnauthorizedException('Bearer token is required');
    }

    req.user = { role: String(req.headers['x-user-role'] ?? '') };
    return true;
  }
}
