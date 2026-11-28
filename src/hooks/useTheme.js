import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

/**
 * useTheme - read the current theme and toggle it.
 *
 *   const { theme, toggleTheme } = useTheme();
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme must be used inside a <ThemeProvider>.');
  }
  return context;
}
