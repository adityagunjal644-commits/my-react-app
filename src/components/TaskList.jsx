import TaskItem from './TaskItem';
import { useTasks } from '../hooks/useTasks';

/**
 * TaskList - renders whichever tasks it is given.
 *
 * It receives `tasks` (already filtered and sorted) as a prop, but pulls the
 * action functions straight from useTasks(). That is a deliberate mix:
 * view-specific data arrives as props, shared actions come from context, so
 * no callbacks have to be passed down through intermediate components.
 */
export default function TaskList({ tasks, hasAnyTasks }) {
  const { toggleTask, editTask, deleteTask } = useTasks();

  if (tasks.length === 0) {
    return (
      <p className="empty">
        {hasAnyTasks
          ? 'No tasks match your filters.'
          : 'Nothing here yet - add your first task above.'}
      </p>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={toggleTask}
          onEdit={editTask}
          onDelete={deleteTask}
        />
      ))}
    </ul>
  );
}
