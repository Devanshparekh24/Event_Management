import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveApiBaseUrl(rawUrl: string): string {
  const cleaned = rawUrl.replace(/\/+$/, '');
  if (!__DEV__ || Platform.OS === 'web') return cleaned;

  const isLocalHost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(
    cleaned,
  );
  if (!isLocalHost) return cleaned;

  const hostUri = Constants.expoConfig?.hostUri;
  const metroHost = hostUri ? hostUri.split(':')[0] : '';
  if (metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1') {
    return cleaned.replace(
      /^(https?:\/\/)(localhost|127\.0\.0\.1)/i,
      `$1${metroHost}`,
    );
  }

  if (Platform.OS === 'android') {
    return cleaned.replace(
      /^(https?:\/\/)(localhost|127\.0\.0\.1)/i,
      '$110.0.2.2',
    );
  }

  return cleaned;
}

export const API_BASE_URL = resolveApiBaseUrl(
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api',
);


let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export function clearAuthToken() {
  authToken = null;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor({
    message,
    status = 500,
    code,
    details,
  }: {
    message: string;
    status?: number;
    code?: string;
    details?: unknown;
  }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export interface RequestOptions {
  params?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  signal?: AbortSignal;
}

function buildUrl(
  path: string,
  params?: RequestOptions['params'],
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = `${API_BASE_URL}${normalizedPath}`;
  if (!params) return base;

  const qs = Object.entries(params)
    .filter(([, val]) => val !== undefined && val !== null && val !== '')
    .map(
      ([key, val]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`,
    )
    .join('&');

  return qs ? `${base}?${qs}` : base;
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers = {}, body, timeoutMs = 15000, signal } = options;

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const url = buildUrl(path, params);

  if (__DEV__) {
    const safeBody =
      body && typeof body === 'object' && !Array.isArray(body)
        ? Object.fromEntries(
            Object.entries(body as Record<string, unknown>).map(([k, v]) =>
              /password|token|secret/i.test(k) ? [k, '***'] : [k, v],
            ),
          )
        : body;
    if (safeBody !== undefined) {
      console.log(`[API ->] ${method} ${url}`, safeBody);
    } else {
      console.log(`[API ->] ${method} ${url}`);
    }
  }

  try {
    const fetchPromise = fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...(signal ? { signal } : {}),
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(
          new ApiError({
            message: `Request timed out reaching ${url}. Verify your backend is running on 0.0.0.0 and allowed by Windows Firewall.`,
            status: 408,
            code: 'TIMEOUT',
          }),
        );
      }, timeoutMs);
    });

    const response = await Promise.race([fetchPromise, timeoutPromise]);

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => null);

    if (!response.ok) {
      if (__DEV__) {
        console.warn(`[API ${response.status}] ${method} ${url}`, payload);
      }
      const errObj =
        payload && typeof payload === 'object'
          ? (payload as Record<string, unknown>)
          : null;
      const arrayMessage = Array.isArray(errObj?.message)
        ? errObj.message
            .filter((item): item is string => typeof item === 'string')
            .join(', ')
        : '';
      const message =
        (typeof errObj?.message === 'string' && errObj.message) ||
        arrayMessage ||
        (typeof errObj?.error === 'string' && errObj.error) ||
        `Request failed with status ${response.status}`;

      throw new ApiError({
        message,
        status: response.status,
        code: typeof errObj?.code === 'string' ? errObj.code : undefined,
        details: errObj?.details ?? payload,
      });
    }

    if (__DEV__) {
      console.log(`[API <- ${response.status}] ${method} ${url}`);
    }

    if (
      payload &&
      typeof payload === 'object' &&
      'data' in payload &&
      Object.keys(payload as Record<string, unknown>).length <= 3
    ) {
      return (payload as { data: T }).data;
    }

    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (__DEV__) {
      console.warn(`[API NETWORK ERROR] ${method} ${url}`, err);
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError({
        message: 'Request was canceled or timed out.',
        status: 408,
        code: 'TIMEOUT',
      });
    }
    throw new ApiError({
      message:
        err instanceof Error
          ? err.message
          : 'Network error. Please try again.',
      status: 0,
      code: 'NETWORK_ERROR',
    });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'body'>) =>
    request<T>('GET', path, options),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'body'>,
  ) => request<T>('POST', path, { ...options, body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'body'>,
  ) => request<T>('PUT', path, { ...options, body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'body'>,
  ) => request<T>('PATCH', path, { ...options, body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'body'>) =>
    request<T>('DELETE', path, options),
};
