import {
  create,
  isAxiosError,
  isCancel,
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveApiBaseUrl(rawUrl: string): string {
  const cleaned = rawUrl.replace(/\/+$/, '');
  if (!__DEV__ || Platform.OS === 'web') return cleaned;

  const isLocalHost = /^https?:\/\/(localhost|4000)(:\d+)?/i.test(
    cleaned,
  );
  if (!isLocalHost) return cleaned;

  const hostUri = Constants.expoConfig?.hostUri;
  const metroHost = hostUri ? hostUri.split(':')[0] : '';
  if (metroHost && metroHost !== 'localhost') {
    return cleaned.replace(
      /^(https?:\/\/)(localhost|4000)/i,
      `$1${metroHost}`,
    );
  }

  if (Platform.OS === 'android') {
    return cleaned.replace(
      /^(https?:\/\/)(localhost|4000)/i,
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

function normalizePath(path: string): string {
  return path.startsWith('/') ? path : `/${path}`;
}

function filterParams(
  params?: RequestOptions['params'],
): Record<string, string | number | boolean> | undefined {
  if (!params) return undefined;
  const filtered: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && val !== '') {
      filtered[key] = val;
    }
  }
  return Object.keys(filtered).length > 0 ? filtered : undefined;
}

function redactBody(body: unknown): unknown {
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    return Object.fromEntries(
      Object.entries(body as Record<string, unknown>).map(([k, v]) =>
        /password|token|secret/i.test(k) ? [k, '***'] : [k, v],
      ),
    );
  }
  return body;
}

function formatFullUrl(config?: Partial<InternalAxiosRequestConfig>): string {
  const base = (config?.baseURL || API_BASE_URL).replace(/\/+$/, '');
  const path = config?.url ? normalizePath(config.url) : '';
  return `${base}${path}`;
}

export const axiosInstance = create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (authToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }

  if (config.data !== undefined && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }

  if (config.params && typeof config.params === 'object') {
    config.params = filterParams(config.params as RequestOptions['params']);
  }

  if (__DEV__) {
    const method = (config.method || 'GET').toUpperCase();
    const url = formatFullUrl(config);
    const safeBody = redactBody(config.data);
    if (safeBody !== undefined) {
      console.log(`[API ->] ${method} ${url}`, safeBody);
    } else {
      console.log(`[API ->] ${method} ${url}`);
    }
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      const method = (response.config.method || 'GET').toUpperCase();
      const url = formatFullUrl(response.config);
      console.log(`[API <- ${response.status}] ${method} ${url}`);
    }
    return response;
  },
  (error: unknown) => {
    if (error instanceof ApiError) return Promise.reject(error);

    if (isAxiosError(error)) {
      const axiosError = error as AxiosError<unknown>;
      const method = (axiosError.config?.method || 'GET').toUpperCase();
      const url = formatFullUrl(axiosError.config);

      if (isCancel(axiosError) || axiosError.code === 'ERR_CANCELED') {
        return Promise.reject(
          new ApiError({
            message: 'Request was canceled or timed out.',
            status: 408,
            code: 'TIMEOUT',
          }),
        );
      }

      if (
        axiosError.code === 'ECONNABORTED' ||
        axiosError.code === 'ETIMEDOUT'
      ) {
        return Promise.reject(
          new ApiError({
            message: `Request timed out reaching ${url}. Verify your backend is running on 0.0.0.0 and allowed by Windows Firewall.`,
            status: 408,
            code: 'TIMEOUT',
          }),
        );
      }

      if (axiosError.response) {
        const { status, data: payload } = axiosError.response;
        if (__DEV__) {
          console.warn(`[API ${status}] ${method} ${url}`, payload);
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
        const baseMessage =
          (typeof errObj?.message === 'string' && errObj.message) ||
          arrayMessage ||
          (typeof errObj?.error === 'string' && errObj.error) ||
          `Request failed with status ${status}`;
        const message =
          status === 404 ? `${baseMessage} (${method} ${url})` : baseMessage;

        return Promise.reject(
          new ApiError({
            message,
            status,
            code: typeof errObj?.code === 'string' ? errObj.code : undefined,
            details: errObj?.details ?? payload,
          }),
        );
      }

      if (__DEV__) {
        console.warn(`[API NETWORK ERROR] ${method} ${url}`, axiosError);
      }
      return Promise.reject(
        new ApiError({
          message: axiosError.message || 'Network error. Please try again.',
          status: 0,
          code: 'NETWORK_ERROR',
        }),
      );
    }

    return Promise.reject(
      new ApiError({
        message:
          error instanceof Error
            ? error.message
            : 'Network error. Please try again.',
        status: 0,
        code: 'NETWORK_ERROR',
      }),
    );
  },
);

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers, body, timeoutMs = 15000, signal } = options;

  const config: AxiosRequestConfig = {
    method,
    url: normalizePath(path),
    params: filterParams(params),
    headers,
    data: body,
    timeout: timeoutMs,
    signal,
  };

  const response = await axiosInstance.request<T>(config);
  const payload = response.data;

  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    Object.keys(payload as Record<string, unknown>).length <= 3
  ) {
    return (payload as unknown as { data: T }).data;
  }

  return payload;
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
