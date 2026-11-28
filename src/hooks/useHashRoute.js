import { useState, useEffect } from 'react';

/** Read the current "#route" from the URL, e.g. "#tasks" -> "tasks". */
function readRoute() {
  return window.location.hash.replace('#', '') || 'home';
}

/**
 * useHashRoute - tiny router for the Navbar's "#home / #tasks / #about" links.
 *
 *   const route = useHashRoute();   // 'home' | 'tasks' | 'about' ...
 *
 * It keeps the current hash in state and updates when the user clicks a link
 * or presses the browser Back/Forward button (the `hashchange` event).
 */
export function useHashRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
