/**
 * Task reducer - the single place where task state is allowed to change.
 *
 * State shape: an array of task objects
 *   { id: string, title: string, priority: 'low'|'medium'|'high',
 *     completed: boolean, createdAt: number }
 *
 * The reducer is PURE: same state + same action => same result, with no
 * randomness, dates or side effects inside it. Anything impure (generating an
 * id, reading the clock) happens in the action creators below, before the
 * action is dispatched. That keeps the reducer trivial to unit test and safe
 * under React StrictMode (which runs reducers twice in development).
 */

export const ACTIONS = {
  ADD: 'task/add',
  TOGGLE: 'task/toggle',
  EDIT: 'task/edit',
  DELETE: 'task/delete',
  CLEAR_COMPLETED: 'task/clearCompleted',
};

/** Generate a unique id (crypto.randomUUID with a fallback for old browsers). */
function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---------- Action creators (impure work lives here) ---------- */

export const addTask = (title, priority = 'medium') => ({
  type: ACTIONS.ADD,
  payload: {
    id: createId(),
    title: title.trim(),
    priority,
    completed: false,
    createdAt: Date.now(),
  },
});

export const toggleTask = (id) => ({ type: ACTIONS.TOGGLE, payload: { id } });

export const editTask = (id, title) => ({
  type: ACTIONS.EDIT,
  payload: { id, title: title.trim() },
});

export const deleteTask = (id) => ({ type: ACTIONS.DELETE, payload: { id } });

export const clearCompleted = () => ({ type: ACTIONS.CLEAR_COMPLETED });

/* ---------- Reducer ---------- */

export function taskReducer(tasks, action) {
  switch (action.type) {
    case ACTIONS.ADD:
      // Newest first. Never mutate: always return a new array.
      return [action.payload, ...tasks];

    case ACTIONS.TOGGLE:
      return tasks.map((task) =>
        task.id === action.payload.id
          ? { ...task, completed: !task.completed }
          : task
      );

    case ACTIONS.EDIT:
      // Ignore edits that would leave an empty title.
      if (!action.payload.title) return tasks;
      return tasks.map((task) =>
        task.id === action.payload.id
          ? { ...task, title: action.payload.title }
          : task
      );

    case ACTIONS.DELETE:
      return tasks.filter((task) => task.id !== action.payload.id);

    case ACTIONS.CLEAR_COMPLETED:
      return tasks.filter((task) => !task.completed);

    default:
      // Unknown action: return the same state so React skips a re-render.
      return tasks;
  }
}
