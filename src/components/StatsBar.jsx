import { useTasks } from '../hooks/useTasks';

/** Summary counts, a progress bar and the "clear completed" button. */
export default function StatsBar() {
  const { stats, clearCompleted } = useTasks();

  return (
    <section className="stats" aria-label="Task statistics">
      <div className="stat-numbers">
        <span>
          <strong>{stats.total}</strong> total
        </span>
        <span>
          <strong>{stats.active}</strong> active
        </span>
        <span>
          <strong>{stats.completed}</strong> done
        </span>
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-valuenow={stats.percentDone}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Tasks completed"
      >
        <div
          className="progress-fill"
          style={{ width: `${stats.percentDone}%` }}
        />
      </div>

      <button
        type="button"
        className="btn btn-small"
        onClick={clearCompleted}
        disabled={stats.completed === 0}
      >
        Clear completed
      </button>
    </section>
  );
}
