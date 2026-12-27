import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createToken, isTokenValid, safeEqual, SESSION_SECONDS } from './token';
import { createThrottle } from './throttle';

const isProduction = process.env.NODE_ENV === 'production';
const usesHttps = isProduction && process.env.PANEL_INSECURE_COOKIE !== '1';
const COOKIE = usesHttps ? '__Host-panel' : 'panel';
const MIN_PASSWORD = 12;
const MIN_SECRET = 32;

const throttle = createThrottle();

export function panelConfig() {
  const password = process.env.PANEL_PASSWORD ?? '';
  const secret = process.env.PANEL_SECRET ?? '';
  if (password.length < MIN_PASSWORD || secret.length < MIN_SECRET) return null;
  return { password, signingKey: `${secret}:${password}` };
}

export async function hasSession() {
  const token = (await cookies()).get(COOKIE)?.value;
  const config = panelConfig();
  return config !== null && isTokenValid(token, config.signingKey);
}

export async function requireSession() {
  if (!(await hasSession())) redirect('/panel/logowanie');
}

export type LoginResult = 'ok' | 'wrong' | 'blocked' | 'unconfigured';

export async function logIn(password: string): Promise<LoginResult> {
  const config = panelConfig();
  if (!config) return 'unconfigured';

  const client = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (throttle.isBlocked(client)) return 'blocked';

  if (!safeEqual(password, config.password)) {
    throttle.fail(client);
    await new Promise((resolve) => setTimeout(resolve, 600));
    return 'wrong';
  }

  throttle.reset(client);
  (await cookies()).set(COOKIE, createToken(config.signingKey), {
    httpOnly: true,
    secure: usesHttps,
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  return 'ok';
}

export async function logOut() {
  (await cookies()).set(COOKIE, '', { httpOnly: true, secure: usesHttps, sameSite: 'strict', path: '/', maxAge: 0 });
}
