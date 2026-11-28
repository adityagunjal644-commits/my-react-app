import { createContext } from 'react';

/**
 * Theme context: { theme: 'light' | 'dark', toggleTheme: () => void }.
 * Consume it through the `useTheme` hook.
 */
export const ThemeContext = createContext(null);
