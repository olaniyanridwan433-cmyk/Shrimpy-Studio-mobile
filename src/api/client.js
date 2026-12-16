import { API_URL } from '../config';

// ---- Errors ---------------------------------------------------------------
export class ApiError extends Error {
  constructor(code, message, status = 0, details) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const REQUEST_TIMEOUT_MS = 15000;
const UPLOAD_TIMEOUT_MS = 90000; // images on slow mobile networks need longer than JSON calls

// ---- Session wiring (set by AuthContext) ------------------------------------
let authToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
  authToken = token || null;
}
export function getAuthToken() {
  return authToken;
}
// Called when the server says the session is no longer valid.
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

// A suspended account is signed out the first time it makes a request (the server answers 403 ACCOUNT_SUSPENDED).
const SIGN_OUT_CODES = new Set(['UNAUTHENTICATED', 'TOKEN_EXPIRED', 'ACCOUNT_SUSPENDED']);

function handleFailure(err, hadToken) {
  if (hadToken && (err.status === 401 || err.status === 403) && SIGN_OUT_CODES.has(err.code) && unauthorizedHandler) {
    try {
      unauthorizedHandler(err);
    } catch (_) {
      /* never let a handler crash the request */
    }
  }
  return err;
}

// ---- Helpers ----------------------------------------------------------------
export function buildQuery(params) {
  if (!params) return '';
  const parts = [];
  Object.keys(params).forEach((k) => {
    const v = params[k];
    if (v === undefined || v === null || v === '') return;
    parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  });
  return parts.join('&');
}

export function withQuery(path, params) {
  const q = buildQuery(params);
  if (!q) return path;
  return path + (path.indexOf('?') === -1 ? '?' : '&') + q;
}

function statusToCode(status) {
  if (status === 401) return 'UNAUTHENTICATED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 429) return 'RATE_LIMITED';
  if (status >= 500) return 'SERVER_ERROR';
  return 'VALIDATION';
}

function parseBody(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (_) {
    return null;
  }
}

function toApiError(status, text) {
  const body = parseBody(text);
  const e = body && body.error;
  if (e && typeof e === 'object') {
    return new ApiError(e.code || statusToCode(status), e.message || 'Request failed', status, e.details);
  }
  return new ApiError(statusToCode(status), 'Request failed (' + status + ')', status);
}

const NETWORK_MESSAGE = 'Could not reach Shrimpy Studio. Check your internet connection and try again.';

function isFormData(v) {
  return typeof FormData !== 'undefined' && v instanceof FormData;
}

// ---- Core request (fetch + AbortController timeout) -------------------------
async function request(method, path, { body, timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  const hadToken = !!authToken;
  const headers = { Accept: 'application/json' };
  if (authToken) headers.Authorization = 'Bearer ' + authToken;

  let payload;
  if (isFormData(body)) {
    payload = body; // fetch sets the multipart boundary itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  let text;
  try {
    res = await fetch(API_URL + path, { method, headers, body: payload, signal: controller.signal });
    text = await res.text();
  } catch (_) {
    throw new ApiError('NETWORK', NETWORK_MESSAGE, 0);
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) throw handleFailure(toApiError(res.status, text), hadToken);
  return parseBody(text) || {};
}

// ---- Multipart upload with progress (XMLHttpRequest exposes upload progress) --
function xhrUpload(method, path, formData, { onProgress, timeoutMs = UPLOAD_TIMEOUT_MS } = {}) {
  const hadToken = !!authToken;
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, API_URL + path);
    xhr.setRequestHeader('Accept', 'application/json');
    if (authToken) xhr.setRequestHeader('Authorization', 'Bearer ' + authToken);
    xhr.timeout = timeoutMs;
    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (ev) => {
        if (ev && ev.lengthComputable && ev.total > 0) onProgress(ev.loaded / ev.total);
      };
    }
    xhr.onload = () => {
      const text = xhr.responseText;
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(parseBody(text) || {});
      } else {
        reject(handleFailure(toApiError(xhr.status, text), hadToken));
      }
    };
    xhr.onerror = () => reject(new ApiError('NETWORK', NETWORK_MESSAGE, 0));
    xhr.ontimeout = () => reject(new ApiError('NETWORK', NETWORK_MESSAGE, 0));
    xhr.onabort = () => reject(new ApiError('NETWORK', NETWORK_MESSAGE, 0));
    xhr.send(formData);
  });
}

// ---- Public API ------------------------------------------------------------
// post/put/patch accept a plain object (sent as JSON) or a FormData (sent as multipart).
export const api = {
  get: (path, params) => request('GET', withQuery(path, params)),
  post: (path, body) => request('POST', path, { body: body === undefined ? {} : body, timeoutMs: isFormData(body) ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS }),
  patch: (path, body) => request('PATCH', path, { body: body === undefined ? {} : body, timeoutMs: isFormData(body) ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS }),
  put: (path, body) => request('PUT', path, { body: body === undefined ? {} : body, timeoutMs: isFormData(body) ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS }),
  del: (path) => request('DELETE', path),
  // upload(path, formData, { method = 'POST', onProgress(0..1) })
  upload: (path, formData, opts = {}) => xhrUpload(opts.method || 'POST', path, formData, opts),
};

export default api;
