/**
 * Turn any error thrown by axios into something the UI can show.
 *
 * Every failed request ends up as one of these kinds:
 *   'cancelled' - we aborted it on purpose (user left the page, new search)
 *   'timeout'   - the server took too long
 *   'network'   - no response at all (offline, DNS, CORS blocked)
 *   'client'    - 4xx: the request itself was wrong (or rate limited)
 *   'server'    - 5xx: the API had a problem
 *   'unknown'   - anything else
 *
 * The result is a plain object { kind, status, message, retryable } so
 * components never have to inspect raw axios errors.
 */

export function parseApiError(error) {
  // Aborted on purpose: not a real failure, the UI should ignore it.
  if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
    return { kind: 'cancelled', status: null, message: '', retryable: false };
  }

  // axios uses ECONNABORTED (or ETIMEDOUT) when the timeout is reached.
  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
    return {
      kind: 'timeout',
      status: null,
      message: 'The request took too long. Please try again.',
      retryable: true,
    };
  }

  const status = error?.response?.status;

  // A request was sent but nothing came back.
  if (!error?.response) {
    return {
      kind: 'network',
      status: null,
      message: 'Cannot reach the server. Check your internet connection.',
      retryable: true,
    };
  }

  if (status === 404) {
    return {
      kind: 'client',
      status,
      message: 'That item was not found.',
      retryable: false,
    };
  }

  if (status === 429) {
    return {
      kind: 'client',
      status,
      message: 'Too many requests. Please wait a moment and try again.',
      retryable: true,
    };
  }

  if (status >= 500) {
    return {
      kind: 'server',
      status,
      message: 'The server had a problem. Please try again later.',
      retryable: true,
    };
  }

  if (status >= 400) {
    return {
      kind: 'client',
      status,
      message: 'The request could not be completed.',
      retryable: false,
    };
  }

  return {
    kind: 'unknown',
    status: status ?? null,
    message: 'Something went wrong. Please try again.',
    retryable: true,
  };
}