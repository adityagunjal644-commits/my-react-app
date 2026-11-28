import { useId, useState } from 'react';
import './Navbar.css';

function Navbar({ brand, links = [] }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="/" className="navbar-brand">
          {brand}
        </a>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>

        <nav aria-label="Main navigation">
          <ul id={menuId} className={`navbar-links ${open ? 'is-open' : ''}`}>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
