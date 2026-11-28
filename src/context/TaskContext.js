import { createContext } from 'react';

/**
 * Two separate contexts for task state:
 *
 *  - TaskStateContext    -> the current `tasks` array (changes often)
 *  - TaskDispatchContext -> the reducer `dispatch` function (never changes)
 *
 * Splitting them means a component that only needs to dispatch actions will
 * not re-render when the task list changes. Components should not import
 * these directly; they use the `useTasks` hook instead.
 *
 * (Kept in a .js file, separate from the provider component, so that the
 * provider file only exports a component - required for fast refresh.)
 */
export const TaskStateContext = createContext(null);
export const TaskDispatchContext = createContext(null);
