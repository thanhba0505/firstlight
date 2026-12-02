import { Request } from 'express';

export const SESSION_COOKIE_NAME = 'firstlight_session';

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: string;
  avatarUrl: string | null;
}

export interface JwtSessionPayload {
  sub: string;
  username: string;
  email: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user?: SessionUser;
}
