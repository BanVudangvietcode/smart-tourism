import { getApiV1BaseUrl } from '@/config/env';
import { STORAGE_KEYS } from './constants';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  headers?: Record<string, string>;
  customToken?: string | null;
  includeAuth?: boolean;
  includeLanguage?: boolean;
  fallbackError?: string;
  useRootRelative?: boolean;
  cache?: RequestCache;
  keepalive?: boolean;
}

export function getStoredToken(customToken?: string | null): string | null {
  if (customToken) return customToken;
  if (typeof window === 'undefined') return null;
  return (
    localStorage.getItem(STORAGE_KEYS.token) ||
    localStorage.getItem(STORAGE_KEYS.adminTokenFallback)
  );
}

export function getStoredLanguage(): string {
  if (typeof window === 'undefined') return 'vi';
  return localStorage.getItem(STORAGE_KEYS.language) || 'vi';
}

function buildUrl(path: string, useRootRelative?: boolean): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  if (useRootRelative) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getApiV1BaseUrl()}${normalized}`;
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message) return record.message;
    if (typeof record.error === 'string' && record.error) return record.error;
  }
  return fallback;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    headers = {},
    customToken,
    includeAuth = true,
    includeLanguage = true,
    fallbackError = 'Yêu cầu thất bại',
    useRootRelative = false,
    cache,
    keepalive,
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const isStringBody = typeof body === 'string';

  const requestHeaders: Record<string, string> = {};
  if (includeLanguage) {
    requestHeaders['Accept-Language'] = getStoredLanguage();
  }
  if (includeAuth) {
    const token = getStoredToken(customToken);
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }
  if (body !== undefined && !isFormData && !isStringBody) {
    requestHeaders['Content-Type'] = 'application/json';
  }
  Object.assign(requestHeaders, headers);

  let serializedBody: BodyInit | undefined;
  if (body !== undefined) {
    if (isFormData || isStringBody) {
      serializedBody = body as BodyInit;
    } else {
      serializedBody = JSON.stringify(body);
    }
  }

  const res = await fetch(buildUrl(path, useRootRelative), {
    method,
    headers: requestHeaders,
    body: serializedBody,
    cache,
    keepalive,
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => null);
    throw new ApiError(extractErrorMessage(errPayload, fallbackError), res.status, errPayload);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return (await res.json()) as T;
  }
  return (await res.json().catch(() => undefined)) as T;
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
