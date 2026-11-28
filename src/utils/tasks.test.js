/**
 * Unit tests for the pure logic (reducer + helpers).
 * Run with:  npm test   (uses Node's built-in test runner, no extra packages)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  taskReducer,
  addTask,
  toggleTask,
  editTask,
  deleteTask,
  clearCompleted,
} from './taskReducer.js';
import { filterTasks, sortTasks, getStats } from './taskUtils.js';

const make = (over) => ({
  id: 'x',
  title: 'Task',
  priority: 'medium',
  completed: false,
  createdAt: 1,
  ...over,
});

test('ADD puts a trimmed task at the front without mutating state', () => {
  const before = [make({ id: 'a' })];
  const after = taskReducer(before, addTask('  Learn hooks  ', 'high'));
  assert.equal(after.length, 2);
  assert.equal(after[0].title, 'Learn hooks');
  assert.equal(after[0].priority, 'high');
  assert.equal(before.length, 1);
});

test('TOGGLE flips only the matching task', () => {
  const state = [make({ id: 'a' }), make({ id: 'b' })];
  const after = taskReducer(state, toggleTask('a'));
  assert.equal(after[0].completed, true);
  assert.equal(after[1].completed, false);
});

test('EDIT updates the title and rejects empty titles', () => {
  const state = [make({ id: 'a', title: 'Old' })];
  assert.equal(taskReducer(state, editTask('a', ' New '))[0].title, 'New');
  assert.equal(taskReducer(state, editTask('a', '   ')), state);
});

test('DELETE and CLEAR_COMPLETED remove the right tasks', () => {
  const state = [
    make({ id: 'a', completed: true }),
    make({ id: 'b' }),
    make({ id: 'c', completed: true }),
  ];
  assert.deepEqual(
    taskReducer(state, deleteTask('b')).map((t) => t.id),
    ['a', 'c']
  );
  assert.deepEqual(
    taskReducer(state, clearCompleted()).map((t) => t.id),
    ['b']
  );
});

test('unknown actions return the identical state object', () => {
  const state = [make()];
  assert.equal(taskReducer(state, { type: 'nope' }), state);
});

test('filterTasks combines status and search', () => {
  const state = [
    make({ id: 'a', title: 'Write docs', completed: true }),
    make({ id: 'b', title: 'Write code' }),
    make({ id: 'c', title: 'Gym' }),
  ];
  assert.deepEqual(
    filterTasks(state, 'active', 'WRITE').map((t) => t.id),
    ['b']
  );
  assert.equal(filterTasks(state, 'all', '').length, 3);
});

test('sortTasks sorts a copy by priority then recency', () => {
  const state = [
    make({ id: 'low', priority: 'low', createdAt: 3 }),
    make({ id: 'high-old', priority: 'high', createdAt: 1 }),
    make({ id: 'high-new', priority: 'high', createdAt: 2 }),
  ];
  assert.deepEqual(
    sortTasks(state, 'priority').map((t) => t.id),
    ['high-new', 'high-old', 'low']
  );
  assert.equal(state[0].id, 'low'); // original untouched
});

test('getStats handles empty and mixed lists', () => {
  assert.equal(getStats([]).percentDone, 0);
  const s = getStats([make({ completed: true }), make(), make(), make()]);
  assert.deepEqual(s, { total: 4, completed: 1, active: 3, percentDone: 25 });
});
