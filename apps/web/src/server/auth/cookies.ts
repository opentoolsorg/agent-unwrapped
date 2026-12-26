const encoder = new TextEncoder();

export type CookieOptions = {
  maxAge?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'Lax' | 'Strict' | 'None';
  path?: string;
};

function serializeCookie(
  name: string,
  value: string,
  options: CookieOptions = {},
): string {
  const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(value)}`];
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  if (options.path) parts.push(`Path=${options.path}`);
  if (options.httpOnly) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  return parts.join('; ');
}

function parseCookieHeader(header: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!header) return map;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      map.set(name, decodeURIComponent(value));
    } catch {
      map.set(name, value);
    }
  }
  return map;
}

export function getCookie(request: Request, name: string): string | null {
  return parseCookieHeader(request.headers.get('Cookie')).get(name) ?? null;
}

export function appendSetCookie(response: Response, cookie: string): Response {
  const headers = new Headers(response.headers);
  headers.append('Set-Cookie', cookie);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function setCookieOnResponse(
  response: Response,
  name: string,
  value: string,
  options: CookieOptions,
): Response {
  return appendSetCookie(response, serializeCookie(name, value, options));
}

export function clearCookieOnResponse(
  response: Response,
  name: string,
  options: Pick<CookieOptions, 'path' | 'secure' | 'sameSite' | 'httpOnly'>,
): Response {
  return appendSetCookie(
    response,
    serializeCookie(name, '', { ...options, maxAge: 0 }),
  );
}

export function secureCookieOptions(request: Request): CookieOptions {
  const url = new URL(request.url);
  const secure = url.protocol === 'https:';
  return {
    httpOnly: true,
    secure,
    sameSite: 'Lax',
    path: '/',
  };
}

export function randomNonce(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return base64UrlEncode(buf);
}

function base64UrlEncode(data: Uint8Array): string {
  let binary = '';
  for (const byte of data) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export { encoder };