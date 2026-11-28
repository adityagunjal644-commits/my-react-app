/**
 * Thin, defensive wrappers around window.localStorage.
 *
 * localStorage can throw (private browsing, quota exceeded, corrupted JSON,
 * or no `window` at all during server rendering/tests). Every caller gets a
 * safe fallback instead of a crash, so persistence is a "nice to have" and
 * never breaks the UI.
 */

/** Read and JSON-parse a value. Returns `fallback` on any problem. */
export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** JSON-stringify and store a value. Silently ignores storage errors. */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable or full - the app keeps working in memory.
  }
}
