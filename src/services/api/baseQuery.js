import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { ENV } from '../../config/env';
import { apiLogger } from './logger';

/**
 * fetch wrapper handed to fetchBaseQuery. It sees the FINAL url (with query
 * string), method, headers, body and the raw response, so every request in the
 * app is logged in this one common place.
 */
const loggedFetch = async (input, init) => {
  if (!ENV.API_LOGGING) return fetch(input, init);

  const started = Date.now();
  const isRequestObject = typeof input !== 'string' && input && input.url;
  const url = isRequestObject ? input.url : String(input);
  const method = ((isRequestObject ? input.method : init?.method) || 'GET').toUpperCase();

  let headers = {};
  let body;
  try {
    const h = isRequestObject ? input.headers : init?.headers;
    if (h && typeof h.forEach === 'function') h.forEach((v, k) => (headers[k] = v));
    else if (h) headers = { ...h };
    body = isRequestObject ? await input.clone().text() : init?.body;
  } catch {
    // logging must never break a request
  }

  apiLogger.request({ method, url, headers, body });

  try {
    const response = await fetch(input, init);
    let text;
    try {
      text = await response.clone().text();
    } catch {
      text = '[unreadable body]';
    }
    apiLogger.response({ method, url, status: response.status, ms: Date.now() - started, body: text });
    return response;
  } catch (error) {
    apiLogger.networkError({ method, url, ms: Date.now() - started, error });
    throw error;
  }
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: ENV.API_URL,
  timeout: 20000,
  fetchFn: loggedFetch,
  prepareHeaders: (headers, { getState }) => {
    headers.set('Accept', 'application/json');
    const token = getState().auth?.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

/** Turns any RTK Query error into a user friendly message. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection.';
  if (error.status === 'TIMEOUT_ERROR') return 'The server took too long to respond.';
  if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.';

  const data = error.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.message) return data.message;
  // ASP.NET validation problem: { errors: { Field: ['msg'] } }
  if (data?.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors).flat()[0];
    if (first) return String(first);
  }
  if (data?.title) return data.title;
  if (typeof error.status === 'number') return `Request failed (${error.status}).`;
  return fallback;
}

/** Common base query: logging (via loggedFetch) + global 401 handling. */
export const baseQuery = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  // Token expired / invalid on a protected call -> sign out. A wrong password on
  // the login endpoint is also a 401 but must stay on the login screen.
  if (result.error?.status === 401 && api.endpoint !== 'login') {
    api.dispatch({ type: 'auth/logout' });
  }
  return result;
};
