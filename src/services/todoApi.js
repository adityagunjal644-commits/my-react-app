import { apiClient } from './apiClient';
import { fromApiPage, fromApiTodo, toApiTodo } from '../utils/todoMapper';

/**
 * Todo API service - the ONLY place that knows URLs and HTTP details.
 * Components and hooks call these functions and get app-shaped data back.
 *
 * Every function accepts an optional AbortSignal so the caller can cancel the
 * request (for example when the component unmounts).
 */

export const PAGE_SIZE = 10;

/** GET /todos?limit=&skip=  ->  { tasks, total, skip, limit, hasMore } */
export async function fetchTodoPage({ limit = PAGE_SIZE, skip = 0, signal } = {}) {
  const { data } = await apiClient.get('/todos', {
    params: { limit, skip },
    signal,
  });
  return fromApiPage(data);
}

/**
 * POST /todos/add -> the created task.
 * (DummyJSON only simulates the write: it replies with the new todo but does
 * not save it, so the app keeps its own copy.)
 */
export async function createTodo(task, { signal } = {}) {
  const { data } = await apiClient.post('/todos/add', toApiTodo(task), { signal });
  return fromApiTodo(data);
}

/** PUT /todos/:id with the changed fields (simulated by the API). */
export async function updateTodo(apiId, changes, { signal } = {}) {
  const { data } = await apiClient.put(`/todos/${apiId}`, changes, { signal });
  return data;
}

/** DELETE /todos/:id (simulated by the API). */
export async function deleteTodo(apiId, { signal } = {}) {
  const { data } = await apiClient.delete(`/todos/${apiId}`, { signal });
  return data;
}