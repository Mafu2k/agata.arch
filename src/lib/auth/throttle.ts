const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED = 5000;

type Entry = { failures: number; until: number };

export function createThrottle() {
  const entries = new Map<string, Entry>();

  const current = (key: string, now: number) => {
    const entry = entries.get(key);
    if (entry && entry.until <= now) {
      entries.delete(key);
      return undefined;
    }
    return entry;
  };

  return {
    isBlocked: (key: string, now = Date.now()) => (current(key, now)?.failures ?? 0) >= MAX_FAILURES,
    fail(key: string, now = Date.now()) {
      if (entries.size >= MAX_TRACKED) entries.clear();
      const failures = (current(key, now)?.failures ?? 0) + 1;
      entries.set(key, { failures, until: now + WINDOW_MS });
    },
    reset: (key: string) => entries.delete(key),
  };
}
