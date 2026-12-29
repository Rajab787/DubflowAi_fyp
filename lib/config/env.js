// Public runtime configuration for the standalone DubFlow AI frontend.
// Only NEXT_PUBLIC_* variables are exposed to the browser; never add secrets here.

const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

/**
 * Normalized base URL for the separate DubFlow AI backend API (no trailing slash).
 * Empty string when not configured.
 */
export const API_BASE_URL = rawApiBaseUrl.trim().replace(/\/+$/, '');

/**
 * Whether a backend API base URL has been configured for this environment.
 */
export function isApiConfigured() {
  return API_BASE_URL.length > 0;
}
