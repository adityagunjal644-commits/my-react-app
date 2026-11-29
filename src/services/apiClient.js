import axios from 'axios';

/**
 * One shared axios instance for the whole app.
 *
 * Why axios instead of the built-in fetch?
 *  - It rejects the promise on 4xx/5xx responses (fetch only rejects on
 *    network failure, so you must remember to check `response.ok`).
 *  - JSON is parsed automatically (`response.data`).
 *  - Timeouts and request cancellation are built in.
 *  - A shared instance gives one place for the base URL and defaults.
 */
export const apiClient = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000, // 10 seconds, then the request fails with ECONNABORTED
  headers: { Accept: 'application/json' },
});