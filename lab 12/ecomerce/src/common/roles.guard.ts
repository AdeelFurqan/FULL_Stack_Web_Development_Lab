import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthRequest } from './auth.guard';
import { ROLES_KEY, UserRole } from './roles';

/** 2b. Guard: checks the role required by @Roles(). Admin can do everything. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const role = context.switchToHttp().getRequest<AuthRequest>().user?.role;
    if (role === 'admin' || required.includes(role as UserRole)) return true;

    throw new ForbiddenException('You do not have permission');
  }
}
