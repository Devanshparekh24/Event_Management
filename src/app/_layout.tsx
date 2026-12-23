import '@/global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import * as Sentry from '@sentry/react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { ToastBanner } from '@/components/ui/ToastBanner';
import { AppThemeProvider, useThemeControl } from '@/context/theme-context';
import { queryClient } from '@/lib/query-client';
import { initSentry } from '@/lib/sentry';
import {
  initGlobalErrorHandling,
  setCurrentScreenName,
} from '@/utils/error-handler';

initSentry();
initGlobalErrorHandling();

function RootNavigator() {
  const { isDark, paperTheme } = useThemeControl();
  const pathname = usePathname();

  useEffect(() => {
    setCurrentScreenName(pathname);
  }, [pathname]);

  return (
    <PaperProvider theme={paperTheme}>
      <View className="flex-1 bg-slate-50 dark:bg-slate-950">
        <StatusBar style={isDark ? 'light' : 'auto'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(events)" />
          <Stack.Screen name="(host)" />
          <Stack.Screen name="(guest)" />
          <Stack.Screen name="(vendor)" />
          <Stack.Screen
            name="modals/host-event"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/assign-coordinator"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/nudge"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/add-household"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/dispatch"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/room-assign"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/add-vendor"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen
            name="modals/ocr-scan"
            options={{ presentation: 'modal' }}
          />
        </Stack>
        <ToastBanner />
      </View>
    </PaperProvider>
  );
}

function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppThemeProvider>
        <RootNavigator />
      </AppThemeProvider>
    </QueryClientProvider>
  );
}

export default __DEV__ ? RootLayout : Sentry.wrap(RootLayout);
