import { useState, useEffect, useCallback } from 'react';
import { parseApiError } from '../utils/apiError';

/**
 * useApi - run an async request when a component mounts and track its state.
 *
 *   const fetchPage = useCallback((signal) => fetchTodoPage({ skip, signal }), [skip]);
 *   const { data, error, isLoading, reload } = useApi(fetchPage);
 *
 * `fetcher` is a function that receives an AbortSignal and returns a promise.
 * It MUST be stable between renders (wrap it in useCallback, as above): the
 * request runs again only when `fetcher` changes or `reload()` is called.
 *
 * What the hook takes care of
 *  - Loading and error states, so components just read booleans.
 *  - Cancellation: the previous request is aborted when the fetcher changes
 *    or the component unmounts, so a slow old response can never overwrite a
 *    newer one (a "race condition") or update an unmounted component.
 *  - Friendly errors: failures are converted by parseApiError into
 *    { kind, status, message, retryable }.
 *  - Retry: reload() runs the same request again.
 *  - The last successful `data` is kept while a new request is loading or
 *    after it fails, so the screen does not go blank.
 *
 * Design note: `isLoading` is DERIVED during render by comparing which request
 * the stored result belongs to with the current request. That avoids setting
 * state synchronously inside the effect (a common source of extra renders and
 * a lint error in modern React).
 */
export function useApi(fetcher) {
  // Bumped by reload() to force the effect to run again.
  const [attempt, setAttempt] = useState(0);

  // The most recent finished request: which request it was, and its outcome.
  const [result, setResult] = useState({
    fetcher: null,
    attempt: -1,
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await fetcher(controller.signal);
        // Ignore the answer if this request was cancelled meanwhile.
        if (controller.signal.aborted) return;
        setResult({ fetcher, attempt, data, error: null });
      } catch (err) {
        const error = parseApiError(err);
        if (error.kind === 'cancelled' || controller.signal.aborted) return;
        // Keep the previous data so the UI can still show it next to the error.
        setResult((previous) => ({
          fetcher,
          attempt,
          data: previous.data,
          error,
        }));
      }
    }

    load();

    // Cleanup runs before the next request and on unmount: cancel this one.
    return () => controller.abort();
  }, [fetcher, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  // The stored result belongs to the current request only if both match.
  const isSettled = result.fetcher === fetcher && result.attempt === attempt;
  const isLoading = !isSettled;
  const error = isSettled ? result.error : null;

  return {
    data: result.data,
    error,
    isLoading,
    isError: error !== null,
    isSuccess: isSettled && error === null,
    reload,
  };
}