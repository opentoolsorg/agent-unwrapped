import { readAuthConfig } from './config';
import { validateReturnTo } from './oauth-urls.mjs';
import { exchangeCodeForToken, fetchGitHubUser, buildAuthorizeRedirect } from './github';
import {
  attachOAuthStateCookie,
  issueOAuthState,
  readOAuthState,
} from './oauth-state';
import {
  attachSessionCookie,
  clearSessionCookie,
  createSessionToken,
  readSession,
} from './session';
import type { AuthConfigSource, SessionPayload } from './types';
import { clearCookieOnResponse, secureCookieOptions } from './cookies';
import { OAUTH_STATE_COOKIE } from './types';

function configOrServiceUnavailable(
  source: AuthConfigSource,
): Response | { config: NonNullable<ReturnType<typeof readAuthConfig>> } {
  const config = readAuthConfig(source);
  if (!config) {
    return new Response(
      JSON.stringify({
        error: 'auth_not_configured',
        message:
          'GitHub sign-in is not configured yet. Prince must set GitHub OAuth secrets — see docs/PRINCE_SETUP.md.',
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
  return { config };
}

function redirect(location: string, status = 302): Response {
  return new Response(null, {
    status,
    headers: { Location: location },
  });
}

/**
 * GET /auth/github — start GitHub browser OAuth (Login nav target).
 */
export async function handleGitHubLogin(
  request: Request,
  env: AuthConfigSource = {},
): Promise<Response> {
  const gate = configOrServiceUnavailable(env);
  if (gate instanceof Response) return gate;
  const { config } = gate;

  const url = new URL(request.url);
  const returnTo =
    validateReturnTo(url.searchParams.get('returnTo') ?? undefined) ?? '/dashboard';

  const { state } = await issueOAuthState(request, config.authSecret, returnTo);
  const location = buildAuthorizeRedirect(config, state);
  let response = redirect(location);
  response = await attachOAuthStateCookie(response, request, state);
  return response;
}

/**
 * GET /auth/github/callback — OAuth redirect URI registered in GitHub.
 */
export async function handleGitHubCallback(
  request: Request,
  env: AuthConfigSource = {},
): Promise<Response> {
  const gate = configOrServiceUnavailable(env);
  if (gate instanceof Response) return gate;
  const { config } = gate;

  const url = new URL(request.url);
  const error = url.searchParams.get('error');
  if (error) {
    return redirect(`/login?error=${encodeURIComponent(error)}`);
  }

  const code = url.searchParams.get('code');
  const stateParam = url.searchParams.get('state');
  if (!code) {
    return redirect('/login?error=missing_code');
  }

  const statePayload = await readOAuthState(
    request,
    stateParam,
    config.authSecret,
  );
  if (!statePayload) {
    return redirect('/login?error=invalid_state');
  }

  try {
    const accessToken = await exchangeCodeForToken(config, code);
    const user = await fetchGitHubUser(accessToken);
    const sessionToken = await createSessionToken(
      { provider: 'github', user },
      config.authSecret,
    );

    let response = redirect(statePayload.returnTo);
    response = attachSessionCookie(response, request, sessionToken);
    const base = secureCookieOptions(request);
    response = clearCookieOnResponse(response, OAUTH_STATE_COOKIE, base);
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'oauth_failed';
    return redirect(`/login?error=${encodeURIComponent(message)}`);
  }
}

/**
 * POST /auth/logout — clear session cookie.
 */
export async function handleLogout(request: Request): Promise<Response> {
  const response = new Response(null, {
    status: 204,
  });
  return clearSessionCookie(response, request);
}

/**
 * GET /auth/session — JSON session for client hooks (optional).
 */
export async function handleSessionJson(
  request: Request,
  env: AuthConfigSource = {},
): Promise<Response> {
  const gate = configOrServiceUnavailable(env);
  if (gate instanceof Response) return gate;
  const { config } = gate;

  const session = await readSession(request, config.authSecret);
  const body = session
    ? { authenticated: true as const, user: session.user }
    : { authenticated: false as const, user: null };
  return Response.json(body);
}

export type { SessionPayload };