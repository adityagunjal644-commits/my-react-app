import { useState, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { useDebounce } from './useDebounce';
import { filterTasks, sortTasks } from '../utils/taskUtils';

/**
 * useTaskFilters - view logic for the task list (custom hook #2).
 *
 * Owns the three "how do I want to look at my tasks" settings and turns the
 * raw task array into the list that should be displayed:
 *
 *   const { visibleTasks, status, setStatus, query, setQuery, sortBy, setSortBy }
 *     = useTaskFilters(tasks);
 *
 * - status and sortBy are remembered between visits (useLocalStorage).
 * - query is plain state; the filtering uses a DEBOUNCED copy so the list does
 *   not re-filter on every keystroke while the input stays instantly responsive.
 * - visibleTasks is derived with useMemo, not stored in state.
 */
export function useTaskFilters(tasks) {
  const [status, setStatus] = useLocalStorage('taskflow.status', 'all');
  const [sortBy, setSortBy] = useLocalStorage('taskflow.sort', 'newest');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);

  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, status, debouncedQuery), sortBy),
    [tasks, status, debouncedQuery, sortBy]
  );

  return {
    visibleTasks,
    status,
    setStatus,
    query,
    setQuery,
    sortBy,
    setSortBy,
  };
}
