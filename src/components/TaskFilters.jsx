import { STATUS_FILTERS, SORT_OPTIONS } from '../utils/taskUtils';

/**
 * TaskFilters - a presentational ("dumb") component.
 * It owns no state; everything comes in as props from useTaskFilters().
 */
export default function TaskFilters({
  status,
  onStatusChange,
  query,
  onQueryChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="filters">
      <div className="segmented" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            className={`segment ${status === option ? 'is-active' : ''}`}
            aria-pressed={status === option}
            onClick={() => onStatusChange(option)}
          >
            {option[0].toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      <input
        type="search"
        className="input grow"
        placeholder="Search tasks..."
        value={query}
        aria-label="Search tasks"
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <select
        className="input"
        value={sortBy}
        aria-label="Sort tasks"
        onChange={(e) => onSortChange(e.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
