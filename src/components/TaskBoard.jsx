import TaskForm from './TaskForm';
import StatsBar from './StatsBar';
import TaskList from './TaskList';
import { useTasks } from '../hooks/useTasks';

/**
 * TaskBoard - the "container" that wires hooks to presentational components.
 * (Step 7 will add filtering, search and sorting here.)
 */
export default function TaskBoard() {
  const { tasks } = useTasks();

  return (
    <main className="board">
      <TaskForm />
      <StatsBar />
      <TaskList tasks={tasks} hasAnyTasks={tasks.length > 0} />
    </main>
  );
}