import { ENV } from '../../config/env';

const SENSITIVE_KEYS = ['password', 'newpassword', 'oldpassword', 'token', 'authorization'];
const MAX_STRING = 120;

/** Masks secrets and shortens huge strings (e.g. base64 logos) for log output. */
export function sanitize(value, key = '', depth = 0) {
  if (value == null) return value;
  if (SENSITIVE_KEYS.includes(String(key).toLowerCase())) return '******';
  if (typeof value === 'string') {
    return value.length > MAX_STRING
      ? `${value.slice(0, 40)}…[${value.length} chars]`
      : value;
  }
  if (typeof value !== 'object') return value;
  if (depth > 5) return '[…]';
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => sanitize(v, key, depth + 1));
  const out = {};
  Object.keys(value).forEach((k) => {
    out[k] = sanitize(value[k], k, depth + 1);
  });
  return out;
}

function parseMaybeJson(text) {
  if (typeof text !== 'string' || !text.length) return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const apiLogger = {
  request({ method, url, headers, body }) {
    if (!ENV.API_LOGGING) return;
    console.log(
      `\n[API ▶] ${method} ${url}`,
      '\n  headers:', sanitize(headers || {}),
      body ? `\n  body:` : '',
      body ? sanitize(parseMaybeJson(body)) : ''
    );
  },
  response({ method, url, status, ms, body }) {
    if (!ENV.API_LOGGING) return;
    const icon = status >= 200 && status < 300 ? '✅' : '❌';
    console.log(
      `\n[API ◀] ${icon} ${status} ${method} ${url} (${ms}ms)`,
      '\n  response:', sanitize(parseMaybeJson(body))
    );
  },
  networkError({ method, url, ms, error }) {
    if (!ENV.API_LOGGING) return;
    console.log(`\n[API ✖] NETWORK ERROR ${method} ${url} (${ms}ms)`, '\n  error:', String(error));
  },
};
