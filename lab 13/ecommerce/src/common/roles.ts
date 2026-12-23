import { SetMetadata } from '@nestjs/common';

export type UserRole = 'admin' | 'customer';
export const ROLES_KEY = 'roles';

/** Marks a route with the role it needs. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
