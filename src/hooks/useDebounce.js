import { useState, useEffect } from 'react';

/**
 * useDebounce - returns `value` only after it has stopped changing for
 * `delay` milliseconds.
 *
 * Usage:
 *   const [query, setQuery] = useState('');
 *   const debouncedQuery = useDebounce(query, 300);
 *   // filter using debouncedQuery, so typing fast does not filter on every key
 *
 * The effect's cleanup function cancels the pending timer whenever `value`
 * changes again (or the component unmounts), which is what makes it a debounce.
 */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
