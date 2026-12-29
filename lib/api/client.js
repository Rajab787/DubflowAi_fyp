import { API_BASE_URL, isApiConfigured } from '@/lib/config/env';

/**
 * Standardized error thrown by apiClient for configuration, network, and HTTP failures.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Optional token provider registered once real authentication is connected.
let authTokenProvider = null;

/**
 * Register a callback returning the current bearer token (or null/undefined).
 * Pass null to clear the provider.
 */
export function setAuthTokenProvider(provider) {
  authTokenProvider = typeof provider === 'function' ? provider : null;
}

function buildUrl(path, query) {
  if (!isApiConfigured()) {
    throw new ApiError(
      'Backend API is not configured. Set NEXT_PUBLIC_API_BASE_URL to connect the DubFlow AI backend.',
      { status: 0, code: 'API_NOT_CONFIGURED' }
    );
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

async function parseResponseBody(response) {
  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  const text = await response.text();
  return text || null;
}

/**
 * Core HTTP request helper for future communication with the separate backend.
 * Supports JSON payloads, FormData (for movie uploads), auth headers, and AbortSignal.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    query,
    headers: customHeaders = {},
    token,
    credentials = 'include',
    signal,
  } = options;

  const url = buildUrl(path, query);
  const headers = new Headers(customHeaders);

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  const resolvedToken = token ?? (authTokenProvider ? authTokenProvider() : null);
  if (resolvedToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${resolvedToken}`);
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  let requestBody;

  if (body !== undefined && body !== null) {
    if (isFormData) {
      // Let the browser set the multipart/form-data boundary automatically.
      headers.delete('Content-Type');
      requestBody = body;
    } else if (typeof body === 'string') {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      requestBody = body;
    } else {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      requestBody = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: requestBody,
      credentials,
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError('Request was cancelled.', { status: 0, code: 'REQUEST_ABORTED' });
    }
    throw new ApiError(
      'Unable to reach the DubFlow AI backend. Please verify the API server is running and try again.',
      { status: 0, code: 'NETWORK_ERROR', details: error?.message ?? null }
    );
  }

  const data = await parseResponseBody(response);

  if (!response.ok) {
    const serverMessage =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      `Request failed with status ${response.status}.`;
    throw new ApiError(String(serverMessage), {
      status: response.status,
      code: (data && typeof data === 'object' && data.code) || 'HTTP_ERROR',
      details: data,
    });
  }

  return data;
}

export const apiClient = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};
