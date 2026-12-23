import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { EVENT_MASTER_ROUTE } from '@/screens/auth/auth-shared';
import { useAppStore } from '@/store/use-app-store';

export default function IndexRoute() {
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);

  if (!hasHydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
        <ActivityIndicator size="large" color="#1B365D" />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href={EVENT_MASTER_ROUTE} />;
  }

  return <Redirect href="/(auth)/login" />;
}
