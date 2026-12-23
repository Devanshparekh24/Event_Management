import type { handleError as HandleErrorFn } from '@/utils/error-handler';

declare global {
  var handleError: typeof HandleErrorFn;
}

export {};
