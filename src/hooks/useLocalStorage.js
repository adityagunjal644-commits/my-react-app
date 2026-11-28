import { useState, useEffect } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

/**
 * useLocalStorage - useState that survives page reloads.
 *
 * Usage:
 *   const [theme, setTheme] = useLocalStorage('app.theme', 'light');
 *
 * Design notes
 * - Lazy initial state: the function form of useState means localStorage is
 *   read once on mount, not on every render.
 * - useEffect writes the value back whenever it changes (a side effect, so it
 *   belongs in an effect and not in render).
 * - A second effect listens to the browser `storage` event so that changing
 *   the value in another tab updates this tab too.
 *
 * @template T
 * @param {string} key          localStorage key
 * @param {T} initialValue      used when nothing is stored yet
 * @returns {[T, import('react').Dispatch<import('react').SetStateAction<T>>]}
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStorage(key, initialValue));

  // Persist on change.
  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  // Stay in sync with other browser tabs.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== key || event.newValue === null) return;
      try {
        setValue(JSON.parse(event.newValue));
      } catch {
        // Ignore malformed data written by something else.
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [key]);

  return [value, setValue];
}
