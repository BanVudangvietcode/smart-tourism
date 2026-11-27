const rawEnv = {
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080',
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
  INTERNAL_API_URL: process.env.INTERNAL_API_URL || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const;

function assertValidUrl(value: string, name: string): string {
  const trimmed = value.trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return trimmed;
}

export const env = {
  apiBaseUrl: assertValidUrl(rawEnv.NEXT_PUBLIC_API_BASE_URL, 'NEXT_PUBLIC_API_BASE_URL'),
  internalApiUrl: rawEnv.INTERNAL_API_URL.trim().replace(/\/+$/, ''),
  googleClientId: rawEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID.trim(),
  isProduction: rawEnv.NODE_ENV === 'production',
} as const;

export function getBackendOrigin(): string {
  const raw = env.internalApiUrl || env.apiBaseUrl;
  return raw.replace(/\/api\/v1\/?$/, '');
}

export function getApiV1BaseUrl(): string {
  if (typeof window !== 'undefined') {
    return '/api/v1';
  }
  const raw = env.internalApiUrl || env.apiBaseUrl;
  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}
