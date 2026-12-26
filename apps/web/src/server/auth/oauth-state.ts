import { OAUTH_STATE_COOKIE, OAUTH_STATE_MAX_AGE_SECONDS } from './types';
import {
  getCookie,
  randomNonce,
  secureCookieOptions,
  setCookieOnResponse,
} from './cookies';
import { signToken, verifyToken } from './token';

export type OAuthStatePayload = {
  nonce: string;
  returnTo: string;
  exp: number;
};

export async function issueOAuthState(
  _request: Request,
  authSecret: string,
  returnTo: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<{ state: string }> {
  const payload: OAuthStatePayload = {
    nonce: randomNonce(),
    returnTo,
    exp: nowSeconds + OAUTH_STATE_MAX_AGE_SECONDS,
  };
  const state = await signToken(JSON.stringify(payload), authSecret);
  return { state };
}

export async function attachOAuthStateCookie(
  response: Response,
  request: Request,
  state: string,
): Response {
  const base = secureCookieOptions(request);
  return setCookieOnResponse(response, OAUTH_STATE_COOKIE, state, {
    ...base,
    maxAge: OAUTH_STATE_MAX_AGE_SECONDS,
  });
}

export async function readOAuthState(
  request: Request,
  queryState: string | null,
  authSecret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<OAuthStatePayload | null> {
  if (!queryState) return null;
  const cookieState = getCookie(request, OAUTH_STATE_COOKIE);
  if (!cookieState || cookieState !== queryState) return null;
  const json = await verifyToken(queryState, authSecret);
  if (!json) return null;
  let payload: OAuthStatePayload;
  try {
    payload = JSON.parse(json) as OAuthStatePayload;
  } catch {
    return null;
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) return null;
  if (!payload.nonce || !payload.returnTo) return null;
  return payload;
}