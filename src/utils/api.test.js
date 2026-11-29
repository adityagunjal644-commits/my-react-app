/**
 * Unit tests for the API data helpers (no network needed).
 * Run with:  npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromApiTodo, fromApiPage, toApiTodo } from './todoMapper.js';
import { parseApiError } from './apiError.js';

test('fromApiTodo converts API fields to the app task shape', () => {
  const task = fromApiTodo(
    { id: 7, todo: '  Buy milk ', completed: 0, userId: 3 },
    1000
  );
  assert.deepEqual(task, {
    id: 'api-7',
    title: 'Buy milk',
    completed: false,
    priority: 'medium',
    createdAt: 1000,
    source: 'api',
    userId: 3,
  });
});

test('fromApiPage maps a page, keeps order and reports hasMore', () => {
  const page = fromApiPage(
    {
      todos: [
        { id: 1, todo: 'A', completed: true, userId: 1 },
        { id: 2, todo: 'B', completed: false, userId: 1 },
      ],
      total: 150,
      skip: 0,
      limit: 2,
    },
    5000
  );
  assert.equal(page.tasks.length, 2);
  assert.ok(page.tasks[0].createdAt > page.tasks[1].createdAt);
  assert.equal(page.hasMore, true);
  assert.equal(page.total, 150);
});

test('fromApiPage reports no more data on the last page and survives bad input', () => {
  const last = fromApiPage({
    todos: [{ id: 150, todo: 'Z', completed: false, userId: 1 }],
    total: 150,
    skip: 149,
    limit: 10,
  });
  assert.equal(last.hasMore, false);

  const empty = fromApiPage(undefined);
  assert.deepEqual(empty.tasks, []);
  assert.equal(empty.hasMore, false);
});

test('toApiTodo builds the POST body', () => {
  assert.deepEqual(toApiTodo({ title: 'Write docs', completed: true }, 5), {
    todo: 'Write docs',
    completed: true,
    userId: 5,
  });
});

test('parseApiError classifies each failure kind', () => {
  assert.equal(parseApiError({ code: 'ERR_CANCELED' }).kind, 'cancelled');
  assert.equal(parseApiError({ name: 'CanceledError' }).kind, 'cancelled');
  assert.equal(parseApiError({ code: 'ECONNABORTED' }).kind, 'timeout');
  assert.equal(parseApiError({ request: {} }).kind, 'network');
  assert.equal(parseApiError({ response: { status: 404 } }).retryable, false);
  assert.equal(parseApiError({ response: { status: 429 } }).retryable, true);
  assert.equal(parseApiError({ response: { status: 503 } }).kind, 'server');
  assert.equal(parseApiError({ response: { status: 400 } }).kind, 'client');
  assert.equal(parseApiError(new Error('boom')).kind, 'network');
});