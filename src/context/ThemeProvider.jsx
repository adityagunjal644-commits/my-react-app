import { useEffect, useMemo, useCallback } from 'react';
import { ThemeContext } from './ThemeContext';
import { useLocalStorage } from '../hooks/useLocalStorage';

/** First visit: follow the operating system's colour scheme. */
function getSystemTheme() {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

/**
 * ThemeProvider - a second, independent context for a UI concern.
 *
 * Why a separate context from tasks? Theme and tasks change for unrelated
 * reasons. Keeping them apart means toggling the theme never re-renders
 * consumers of task data, and vice versa.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('taskflow.theme', getSystemTheme());

  // Side effect: reflect the theme on <html data-theme="..."> for CSS.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(
    () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
    [setTheme]
  );

  // Memoise the context value so consumers only re-render when it truly changes.
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
