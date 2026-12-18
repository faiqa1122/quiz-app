import type { Request } from 'express';
import type { Role } from '@prisma/client';

export const SESSION_COOKIE = 'session';

export type AuthUser = { id: string; role: Role };

export type AuthedRequest = Request & { user: AuthUser };
