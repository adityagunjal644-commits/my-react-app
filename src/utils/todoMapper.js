/**
 * Mappers between the DummyJSON "todo" shape and the app's own "task" shape.
 *
 * Why map at all? The API and the UI should not depend on each other's field
 * names. If the API changes (or we switch to another one), only this file
 * changes and the components keep working.
 *
 *   API todo : { id: 7, todo: 'Buy milk', completed: false, userId: 3 }
 *   App task : { id: 'api-7', title: 'Buy milk', completed: false,
 *                priority: 'medium', createdAt: 1700000000000,
 *                source: 'api', userId: 3 }
 */

/** Priority given to tasks that come from the API (it has no priorities). */
export const DEFAULT_API_PRIORITY = 'medium';

/** Convert one API todo into an app task. */
export function fromApiTodo(todo, importedAt = Date.now()) {
  return {
    id: `api-${todo.id}`,
    title: String(todo.todo ?? '').trim(),
    completed: Boolean(todo.completed),
    priority: DEFAULT_API_PRIORITY,
    createdAt: importedAt,
    source: 'api',
    userId: todo.userId,
  };
}

/**
 * Convert a whole API response ({ todos, total, skip, limit }) into
 * { tasks, total, skip, limit, hasMore }.
 *
 * Tasks keep the API's order: createdAt is decreased by 1 ms per item so the
 * app's "newest first" sort shows them in the same order the API returned.
 */
export function fromApiPage(data, importedAt = Date.now()) {
  const todos = Array.isArray(data?.todos) ? data.todos : [];
  const skip = Number(data?.skip) || 0;
  const total = Number(data?.total) || 0;

  return {
    tasks: todos.map((todo, index) => fromApiTodo(todo, importedAt - index)),
    total,
    skip,
    limit: Number(data?.limit) || todos.length,
    hasMore: skip + todos.length < total,
  };
}

/** Convert an app task into the body the API expects for POST /todos/add. */
export function toApiTodo(task, userId = 1) {
  return {
    todo: task.title,
    completed: Boolean(task.completed),
    userId,
  };
}