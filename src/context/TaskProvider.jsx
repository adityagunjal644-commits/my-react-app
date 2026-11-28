import { useReducer, useEffect } from 'react';
import { TaskStateContext, TaskDispatchContext } from './TaskContext';
import { taskReducer } from '../utils/taskReducer';
import { readStorage, writeStorage } from '../utils/storage';

export const TASKS_STORAGE_KEY = 'taskflow.tasks';

/** Load saved tasks, guarding against corrupted or unexpected data. */
function loadTasks() {
  const saved = readStorage(TASKS_STORAGE_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

/**
 * TaskProvider - owns the app's task state.
 *
 * useReducer is used instead of useState because every update is one of a
 * few named transitions (add / toggle / edit / delete / clear) that all touch
 * the same array. A reducer keeps those rules in one tested place.
 *
 * Third argument of useReducer (`loadTasks`) is a lazy initializer: it runs
 * once on mount to hydrate state from localStorage.
 */
export function TaskProvider({ children }) {
  const [tasks, dispatch] = useReducer(taskReducer, undefined, loadTasks);

  // Side effect: persist after every change.
  useEffect(() => {
    writeStorage(TASKS_STORAGE_KEY, tasks);
  }, [tasks]);

  return (
    <TaskStateContext value={tasks}>
      <TaskDispatchContext value={dispatch}>{children}</TaskDispatchContext>
    </TaskStateContext>
  );
}
