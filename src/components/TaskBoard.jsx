import TaskForm from './TaskForm';
import StatsBar from './StatsBar';
import TaskFilters from './TaskFilters';
import TaskList from './TaskList';
import { useTasks } from '../hooks/useTasks';
import { useTaskFilters } from '../hooks/useTaskFilters';

/**
 * TaskBoard - the "container" that wires hooks to presentational components.
 *
 * It reads shared state with useTasks(), derives the visible list with
 * useTaskFilters(), and hands the results to its children.
 */
export default function TaskBoard() {
  const { tasks } = useTasks();
  const filters = useTaskFilters(tasks);

  return (
    <main className="board">
      <TaskForm />
      <StatsBar />
      <TaskFilters
        status={filters.status}
        onStatusChange={filters.setStatus}
        query={filters.query}
        onQueryChange={filters.setQuery}
        sortBy={filters.sortBy}
        onSortChange={filters.setSortBy}
      />
      <TaskList tasks={filters.visibleTasks} hasAnyTasks={tasks.length > 0} />
    </main>
  );
}
