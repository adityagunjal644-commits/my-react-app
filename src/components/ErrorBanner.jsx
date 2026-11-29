/**
 * ErrorBanner - shows a friendly message when a request fails.
 *
 * `error` is the object produced by parseApiError:
 *   { kind, status, message, retryable }
 * A Retry button appears only when trying again could help (network problem,
 * timeout, server error). A 404, for example, would fail again, so no button.
 */
export default function ErrorBanner({ error, onRetry }) {
  return (
    <div className="banner-error" role="alert">
      <div>
        <strong>Could not load tasks.</strong>
        <p>{error.message}</p>
      </div>
      {error.retryable && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}