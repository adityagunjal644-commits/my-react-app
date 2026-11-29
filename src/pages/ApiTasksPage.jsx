import { useCallback } from 'react';
import { ThemeProvider } from '../context/ThemeProvider';
import Header from '../components/Header';
import ApiTaskList from '../components/ApiTaskList';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorBanner from '../components/ErrorBanner';
import { useApi } from '../hooks/useApi';
import { fetchTodoPage } from '../services/todoApi';
import '../styles/taskflow.css';
import '../styles/apitasks.css';

/**
 * ApiTasksPage - shown when the URL hash is #api-tasks.
 *
 * Fetches the first page of todos from the DummyJSON API and handles every
 * state of the request:
 *   loading -> skeleton rows
 *   error   -> banner with a "Try again" button (old data stays visible)
 *   empty   -> friendly message
 *   success -> the task list
 */
export default function ApiTasksPage() {
  // useCallback keeps this function the same between renders, so useApi
  // only sends a new request when we actually want one (see useApi docs).
  const fetchFirstPage = useCallback(
    (signal) => fetchTodoPage({ signal }),
    []
  );
  const { data, error, isLoading, reload } = useApi(fetchFirstPage);

  const tasks = data?.tasks ?? [];
  const showSkeleton = isLoading && !data;

  return (
    <ThemeProvider>
      <div className="taskflow">
        <div className="app">
          <Header />

          <main className="board" aria-busy={isLoading}>
            <h2>Tasks from the API</h2>

            {data && (
              <p className="api-meta">
                Showing {tasks.length} of {data.total} tasks from dummyjson.com
              </p>
            )}

            {error && <ErrorBanner error={error} onRetry={reload} />}

            {showSkeleton && <LoadingSkeleton rows={5} />}

            {data && tasks.length === 0 && !error && (
              <p className="empty">No tasks were returned by the API.</p>
            )}

            {tasks.length > 0 && <ApiTaskList tasks={tasks} />}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}