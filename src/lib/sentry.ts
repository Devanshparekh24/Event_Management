import { isRunningInExpoGo } from 'expo';
import * as Sentry from '@sentry/react-native';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;

export function initSentry() {
  if (__DEV__ || !dsn) return;

  Sentry.init({
    dsn,
    enabled: true,
    environment: 'production',
    sendDefaultPii: true,
    integrations: [
      Sentry.expoRouterIntegration({
        enableTimeToInitialDisplay: !isRunningInExpoGo(),
      }),
      Sentry.mobileReplayIntegration(),
      Sentry.feedbackIntegration(),
    ],
    enableNativeFramesTracking: !isRunningInExpoGo(),
    tracesSampleRate: __DEV__ ? 1.0 : 0.1,
    profilesSampleRate: __DEV__ ? 1.0 : 0.1,
    enableLogs: true,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}
