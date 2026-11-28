/**
 * Pure helper functions for DERIVED data (filtering, sorting, statistics).
 *
 * Derived data is never stored in state. We keep one source of truth (the
 * `tasks` array) and compute everything else from it, which removes a whole
 * class of "two pieces of state got out of sync" bugs.
 */

export const PRIORITIES = ['low', 'medium', 'high'];

export const STATUS_FILTERS = ['all', 'active', 'completed'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'priority', label: 'Priority' },
  { value: 'alpha', label: 'A to Z' },
];

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

/** Keep tasks matching the status filter and the (case-insensitive) search. */
export function filterTasks(tasks, status, query) {
  const needle = query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (status === 'active' && task.completed) return false;
    if (status === 'completed' && !task.completed) return false;
    return needle === '' || task.title.toLowerCase().includes(needle);
  });
}

/** Return a sorted COPY (Array.prototype.sort mutates, so we spread first). */
export function sortTasks(tasks, sortBy) {
  const copy = [...tasks];
  switch (sortBy) {
    case 'oldest':
      return copy.sort((a, b) => a.createdAt - b.createdAt);
    case 'priority':
      return copy.sort(
        (a, b) =>
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          b.createdAt - a.createdAt
      );
    case 'alpha':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'newest':
    default:
      return copy.sort((a, b) => b.createdAt - a.createdAt);
  }
}

/** Counts and completion percentage for the stats bar. */
export function getStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  return {
    total,
    completed,
    active: total - completed,
    percentDone: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
