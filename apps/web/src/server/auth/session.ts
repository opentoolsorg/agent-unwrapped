import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  type AuthConfig,
  type SessionPayload,
} from './types';
import {
  clearCookieOnResponse,
  getCookie,
  secureCookieOptions,
  setCookieOnResponse,
} from './cookies';
import { signToken, verifyToken } from './token';

export async function createSessionToken(
  payload: Omit<SessionPayload, 'iat' | 'exp' | 'v'>,
  authSecret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<string> {
  const full: SessionPayload = {
    v: 1,
    ...payload,
    iat: nowSeconds,
    exp: nowSeconds + SESSION_MAX_AGE_SECONDS,
  };
  return signToken(JSON.stringify(full), authSecret);
}

export async function readSession(
  request: Request,
  authSecret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<SessionPayload | null> {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const json = await verifyToken(token, authSecret);
  if (!json) return null;
  let parsed: SessionPayload;
  try {
    parsed = JSON.parse(json) as SessionPayload;
  } catch {
    return null;
  }
  if (parsed.v !== 1 || parsed.provider !== 'github') return null;
  if (typeof parsed.exp !== 'number' || parsed.exp <= nowSeconds) return null;
  if (!parsed.user?.id || !parsed.user?.login) return null;
  return parsed;
}

export function attachSessionCookie(
  response: Response,
  request: Request,
  token: string,
): Response {
  const base = secureCookieOptions(request);
  return setCookieOnResponse(response, SESSION_COOKIE, token, {
    ...base,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(
  response: Response,
  request: Request,
): Response {
  const base = secureCookieOptions(request);
  return clearCookieOnResponse(response, SESSION_COOKIE, base);
}

export type SessionUser = SessionPayload['user'];

export async function getSessionUser(
  request: Request,
  config: AuthConfig,
): Promise<SessionUser | null> {
  const session = await readSession(request, config.authSecret);
  return session?.user ?? null;
}