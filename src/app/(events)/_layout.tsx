import { Tabs } from 'expo-router/js-tabs';
import { Calendar, Settings } from 'lucide-react-native';

import { useTabBarOptions } from '@/hooks/use-tab-bar-options';

export default function EventsTabsLayout() {
  const { safeAreaInsets, screenOptions } = useTabBarOptions();

  return (
    <Tabs safeAreaInsets={safeAreaInsets} screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Events',
          tabBarIcon: ({ color, size }) => (
            <Calendar
              color={typeof color === 'string' ? color : '#1B365D'}
              size={size ?? 19}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Settings
              color={typeof color === 'string' ? color : '#1B365D'}
              size={size ?? 19}
            />
          ),
        }}
      />
    </Tabs>
  );
}
