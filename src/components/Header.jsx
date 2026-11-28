import { useTheme } from '../hooks/useTheme';

/** App title plus the light/dark toggle (consumes ThemeContext). */
export default function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div>
        <h1>TaskFlow</h1>
        <p className="subtitle">A task manager built with React hooks</p>
      </div>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      >
        {theme === 'light' ? 'Dark mode' : 'Light mode'}
      </button>
    </header>
  );
}
