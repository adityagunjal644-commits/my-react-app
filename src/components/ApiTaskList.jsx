import { memo } from 'react';

/** One read-only row for a task that came from the API. */
const ApiTaskRow = memo(function ApiTaskRow({ task }) {
  return (
    <li className={`task ${task.completed ? 'is-done' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        disabled
        aria-label={`${task.title} is ${task.completed ? 'done' : 'not done'}`}
      />
      <span className="task-title grow">{task.title}</span>
      <span className="user-chip">User {task.userId}</span>
    </li>
  );
});

/** ApiTaskList - renders the tasks fetched from the API. */
export default function ApiTaskList({ tasks }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <ApiTaskRow key={task.id} task={task} />
      ))}
    </ul>
  );
}