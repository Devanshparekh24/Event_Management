import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Alert, Platform } from 'react-native';

import {
  ApiError,
  apiClient,
  clearAuthToken,
  getApiErrorMessage,
} from '@/services/api-client';
import type { UserErrorLogPayload } from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import { useAppStore } from '@/store/use-app-store';
import type { ToastType } from '@/types/models';

export interface HandleErrorOptions {
  fallback?: string;
  context?: string;
  screenName?: string;
  functionName?: string;
  fileName?: string;
  lineNumber?: number;
  errorType?: string;
  isFatal?: boolean;
  logToServer?: boolean;
  toastType?: ToastType;
  showToast?: boolean;
  showAlert?: boolean;
  alertTitle?: string;
  setError?: (message: string) => void;
  clearTokenOn401?: boolean;
}

interface ParsedStackLocation {
  functionName: string;
  fileName: string;
  lineNumber: number;
}

interface RnErrorUtilsLike {
  getGlobalHandler?: () => ((error: unknown, isFatal?: boolean) => void) | undefined;
  setGlobalHandler?: (handler: (error: unknown, isFatal?: boolean) => void) => void;
}

let activeScreenName = 'unknown';
let globalHandlersRegistered = false;

export function setCurrentScreenName(screenName: string | null | undefined) {
  const cleaned = (screenName ?? '').trim();
  if (cleaned) {
    activeScreenName = cleaned;
  }
}

function cleanFilePath(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0] ?? rawPath;
  return withoutQuery.replace(/^https?:\/\/[^/]+/, '').trim() || 'unknown';
}

function parseStackLocation(stack?: string): ParsedStackLocation {
  if (!stack) {
    return { functionName: 'unknown', fileName: 'unknown', lineNumber: 0 };
  }

  const lines = stack.split('\n').map((line) => line.trim());
  for (const line of lines) {
    if (!line || line.includes('error-handler')) continue;

    // Chrome/V8/Hermes: "at fnName (path/file.tsx:123:45)" or "at path/file.tsx:123:45"
    const v8Match = line.match(
      /^at\s+(?:(.+?)\s+\((.+?):(\d+):(\d+)\)|(.+?):(\d+):(\d+))$/,
    );
    if (v8Match) {
      const fn = v8Match[1] || 'anonymous';
      const file = cleanFilePath(v8Match[2] || v8Match[5] || 'unknown');
      const lineNum = Number(v8Match[3] || v8Match[6] || 0);
      return {
        functionName: fn,
        fileName: file,
        lineNumber: Number.isFinite(lineNum) ? lineNum : 0,
      };
    }

    // JSC/Safari: "fnName@path/file.tsx:123:45"
    const jscMatch = line.match(/^([^@]+)@(.+?):(\d+):(\d+)$/);
    if (jscMatch) {
      const lineNum = Number(jscMatch[3] || 0);
      return {
        functionName: jscMatch[1] || 'anonymous',
        fileName: cleanFilePath(jscMatch[2] || 'unknown'),
        lineNumber: Number.isFinite(lineNum) ? lineNum : 0,
      };
    }
  }

  return { functionName: 'unknown', fileName: 'unknown', lineNumber: 0 };
}

function buildDeviceInfo(): Record<string, unknown> {
  try {
    return {
      brand: Device.brand ?? null,
      manufacturer: Device.manufacturer ?? null,
      modelName: Device.modelName ?? null,
      deviceName: Device.deviceName ?? null,
      osName: Device.osName ?? Platform.OS,
      osVersion: Device.osVersion ?? String(Platform.Version),
      isDevice: Device.isDevice,
    };
  } catch {
    return {
      osName: Platform.OS,
      osVersion: String(Platform.Version),
    };
  }
}

function resolveNumericUserId(): number {
  const state = useAppStore.getState();
  const raw = state.userId ?? state.currentUser.userId ?? 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 0;
}

function resolveErrorType(error: unknown, explicitType?: string): string {
  if (explicitType) return explicitType;
  if (error instanceof ApiError) {
    return error.code ? `${error.name}:${error.code}` : `${error.name}:${error.status}`;
  }
  if (error instanceof Error && error.name) return error.name;
  return typeof error;
}

function safeSerializeError(error: unknown): string {
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error ?? '');
  } catch {
    return String(error ?? '');
  }
}

export function buildUserErrorLogPayload(
  error: unknown,
  message: string,
  options: HandleErrorOptions = {},
): UserErrorLogPayload {
  const errorStack =
    error instanceof Error
      ? (error.stack ?? `${error.name}: ${error.message}`)
      : safeSerializeError(error);

  const parsed = parseStackLocation(errorStack);
  const numericUserId = resolveNumericUserId();

  return {
    screen_name: (
      options.screenName ||
      activeScreenName ||
      options.context ||
      'unknown'
    ).slice(0, 150),
    function_name: (
      options.functionName ||
      (parsed.functionName !== 'unknown'
        ? parsed.functionName
        : options.context) ||
      'unknown'
    ).slice(0, 150),
    file_name: (options.fileName || parsed.fileName).slice(0, 200),
    line_number: options.lineNumber ?? parsed.lineNumber,
    error_message: message.slice(0, 500),
    error_stack: (errorStack || message).slice(0, 2000),
    error_type: resolveErrorType(error, options.errorType).slice(0, 100),
    is_fatal: Boolean(options.isFatal ?? false),
    ...(numericUserId > 0 ? { user_id: numericUserId } : {}),
    device_info: buildDeviceInfo(),
    app_version: Constants.expoConfig?.version ?? '1.0.0',
    platform: Platform.OS,
  };
}

/**
 * Posts the structured error log to `/api/user_error_log`.
 * Never invokes `handleError` on failure so logging errors cannot recurse.
 */
export async function logUserErrorToServer(
  payload: UserErrorLogPayload,
): Promise<void> {
  try {
    await apiClient.post(ENDPOINTS.errorLogs.create, payload, {
      timeoutMs: 8000,
    });
  } catch (logErr) {
    if (__DEV__) {
      console.warn('[UserErrorLog] Failed to send error log:', logErr);
    }
  }
}

/**
 * Global error handler for API requests, React Query mutations, try/catch blocks,
 * and uncaught runtime errors. Normalizes the message, updates optional UI state,
 * logs in dev, reports to `/api/user_error_log`, and shows the global toast banner.
 */
export function handleError(
  error: unknown,
  options: HandleErrorOptions = {},
): string {
  const {
    fallback,
    context,
    toastType = 'rose',
    showToast = true,
    showAlert = true,
    alertTitle = 'Error',
    setError,
    clearTokenOn401 = false,
    logToServer = !__DEV__,
  } = options;

  const message = getApiErrorMessage(error, fallback);

  if (clearTokenOn401 && error instanceof ApiError && error.status === 401) {
    clearAuthToken();
  }

  if (__DEV__) {
    const prefix = context ? `[${context}]` : '[AppError]';
    console.warn(`${prefix} ${message}`, error);
  }

  if (setError) {
    setError(message);
  }

  if (showToast) {
    useAppStore.getState().showToast(message, toastType);
  }

  if (showAlert) {
    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.alert === 'function'
    ) {
      window.alert(`${alertTitle}: ${message}`);
    } else {
      Alert.alert(alertTitle, message);
    }
  }

  if (logToServer) {
    const payload = buildUserErrorLogPayload(error, message, options);
    void logUserErrorToServer(payload);
  }

  return message;
}

/**
 * Registers `handleError` on `globalThis` and hooks uncaught React Native / Web
 * global errors so fatal and unhandled rejections flow through `handleError`.
 */
export function initGlobalErrorHandling() {
  (globalThis as typeof globalThis & { handleError?: typeof handleError }).handleError =
    handleError;

  if (globalHandlersRegistered) return;
  globalHandlersRegistered = true;

  const rnErrorUtils = (
    globalThis as typeof globalThis & { ErrorUtils?: RnErrorUtilsLike }
  ).ErrorUtils;

  if (rnErrorUtils?.setGlobalHandler) {
    const previousHandler = rnErrorUtils.getGlobalHandler?.();
    rnErrorUtils.setGlobalHandler((error: unknown, isFatal?: boolean) => {
      handleError(error, {
        context: 'GlobalErrorHandler',
        isFatal: Boolean(isFatal),
        showToast: !isFatal,
      });
      previousHandler?.(error, isFatal);
    });
  }

  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('error', (event: Event) => {
      const errEvent = event as ErrorEvent;
      handleError(errEvent.error ?? new Error(errEvent.message || 'Unhandled error'), {
        context: 'WindowError',
        fileName: errEvent.filename ? cleanFilePath(errEvent.filename) : undefined,
        lineNumber: errEvent.lineno || undefined,
        isFatal: true,
        showToast: false,
      });
    });

    globalThis.addEventListener('unhandledrejection', (event: Event) => {
      const rejEvent = event as PromiseRejectionEvent;
      handleError(rejEvent.reason ?? new Error('Unhandled promise rejection'), {
        context: 'UnhandledPromiseRejection',
        isFatal: false,
        showToast: false,
      });
    });
  }
}

(globalThis as typeof globalThis & { handleError?: typeof handleError }).handleError =
  handleError;
