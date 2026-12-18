import { ExecutionContext, SetMetadata, createParamDecorator } from '@nestjs/common';
import type { Role } from '@prisma/client';
import type { AuthedRequest, AuthUser } from './auth.types';

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';

/** Is route par login zaroori nahi (signup, login) */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Sirf in roles ko ijazat hai */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Login hua user (id aur role) controller mein lene ke liye */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    return ctx.switchToHttp().getRequest<AuthedRequest>().user;
  },
);
