import { useContext, useMemo } from 'react';
import {
  TaskStateContext,
  TaskDispatchContext,
} from '../context/TaskContext';
import {
  addTask,
  toggleTask,
  editTask,
  deleteTask,
  clearCompleted,
} from '../utils/taskReducer';
import { getStats } from '../utils/taskUtils';

/**
 * useTasks - the public API for task state (custom hook #1).
 *
 * It hides the context + reducer wiring behind friendly functions, so
 * components never build action objects or touch `dispatch` themselves:
 *
 *   const { tasks, stats, addTask, toggleTask } = useTasks();
 *   addTask('Write docs', 'high');
 *
 * The action functions are memoised on `dispatch` (which never changes), so
 * they keep the same identity across renders. That lets memoised children
 * (React.memo) skip re-rendering.
 */
export function useTasks() {
  const tasks = useContext(TaskStateContext);
  const dispatch = useContext(TaskDispatchContext);

  if (tasks === null || dispatch === null) {
    throw new Error('useTasks must be used inside a <TaskProvider>.');
  }

  const actions = useMemo(
    () => ({
      addTask: (title, priority) => dispatch(addTask(title, priority)),
      toggleTask: (id) => dispatch(toggleTask(id)),
      editTask: (id, title) => dispatch(editTask(id, title)),
      deleteTask: (id) => dispatch(deleteTask(id)),
      clearCompleted: () => dispatch(clearCompleted()),
    }),
    [dispatch]
  );

  // Derived data: recomputed only when the task list changes.
  const stats = useMemo(() => getStats(tasks), [tasks]);

 return { tasks, stats, ...actions };
}