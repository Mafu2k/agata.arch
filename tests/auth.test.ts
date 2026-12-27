import { describe, expect, it } from 'vitest';
import { createThrottle } from '@/lib/auth/throttle';
import { createToken, isTokenValid, SESSION_SECONDS } from '@/lib/auth/token';

const KEY = 'klucz-tylko-do-testow';

describe('sesja', () => {
  it('przyjmuje własny token', () => expect(isTokenValid(createToken(KEY), KEY)).toBe(true));
  it('odrzuca inny klucz, zmieniony token i brak tokenu', () => {
    const token = createToken(KEY);
    expect(isTokenValid(token, 'inny-klucz')).toBe(false);
    expect(isTokenValid(`9${token}`, KEY)).toBe(false);
    expect(isTokenValid(undefined, KEY)).toBe(false);
    expect(isTokenValid('', KEY)).toBe(false);
  });
  it('wygasa', () => {
    const past = Date.now() - (SESSION_SECONDS + 1) * 1000;
    expect(isTokenValid(createToken(KEY, past), KEY)).toBe(false);
  });
});

describe('blokada prób', () => {
  it('blokuje po pięciu błędach i odpuszcza po kwadransie', () => {
    const throttle = createThrottle();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(throttle.isBlocked('a', 0)).toBe(false);
      throttle.fail('a', 0);
    }
    expect(throttle.isBlocked('a', 1)).toBe(true);
    expect(throttle.isBlocked('b', 1)).toBe(false);
    expect(throttle.isBlocked('a', 15 * 60 * 1000 + 1)).toBe(false);
  });
});
