/**
 * LoadingSkeleton - grey placeholder rows shown while data is loading.
 *
 * Skeletons feel faster than a lone spinner because the page layout is
 * already visible and nothing jumps when the real data arrives.
 * `role="status"` lets screen readers announce that content is loading.
 */
export default function LoadingSkeleton({ rows = 5 }) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading tasks">
      {Array.from({ length: rows }, (_, index) => (
        <div className="skeleton-row" key={index} aria-hidden="true" />
      ))}
      <span className="visually-hidden">Loading tasks...</span>
    </div>
  );
}