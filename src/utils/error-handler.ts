import {
  ApiError,
  clearAuthToken,
  getApiErrorMessage,
} from "@/services/api-client";
import { useAppStore } from "@/store/use-app-store";
import type { ToastType } from "@/types/models";

export interface HandleErrorOptions {
  fallback?: string;
  context?: string;
  toastType?: ToastType;
  showToast?: boolean;
  setError?: (message: string) => void;
  clearTokenOn401?: boolean;
}

/**
 * Global error handler for API requests, React Query mutations, and try/catch blocks.
 * Normalizes the error message, updates optional UI error state, logs in dev,
 * and shows the global toast banner.
 */
export function handleError(
  error: unknown,
  options: HandleErrorOptions = {},
): string {
  const {
    fallback,
    context,
    toastType = "rose",
    showToast = true,
    setError,
    clearTokenOn401 = false,
  } = options;

  const message = getApiErrorMessage(error, fallback);

  if (clearTokenOn401 && error instanceof ApiError && error.status === 401) {
    clearAuthToken();
  }

  if (__DEV__) {
    const prefix = context ? `[${context}]` : "[AppError]";
    console.warn(`${prefix} ${message}`, error);
  }

  if (setError) {
    setError(message);
  }

  if (showToast) {
    useAppStore.getState().showToast(message, toastType);
  }

  return message;
}
