/** Product-specific API destination. Keep this file out of cross-product sync. */
const configuredApiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, '') || 'http://localhost:3006';

/** Route this machine's server-mode browser traffic through Next to avoid VPN/NAT hairpin failures. */
export const API_BASE_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? '/api/backend'
    : configuredApiBaseUrl;
