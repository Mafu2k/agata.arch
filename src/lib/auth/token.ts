import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const SESSION_DAYS = 14;
export const SESSION_SECONDS = SESSION_DAYS * 24 * 60 * 60;

const digest = (value: string) => createHash('sha256').update(value).digest();

export function safeEqual(left: string, right: string) {
  return timingSafeEqual(digest(left), digest(right));
}

const sign = (payload: string, secret: string) =>
  createHmac('sha256', secret).update(payload).digest('base64url');

export function createToken(secret: string, now = Date.now()) {
  const payload = `${now + SESSION_SECONDS * 1000}.${randomBytes(12).toString('base64url')}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function isTokenValid(token: string | undefined, secret: string, now = Date.now()) {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expires, nonce, signature] = parts;
  if (!safeEqual(signature, sign(`${expires}.${nonce}`, secret))) return false;
  return Number(expires) > now;
}
