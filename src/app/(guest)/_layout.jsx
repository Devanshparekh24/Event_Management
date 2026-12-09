import { Tabs } from 'expo-router/js-tabs';
import { CalendarCheck, FileCheck2, Sparkles } from 'lucide-react-native';

import { useTabBarOptions } from '@/hooks/use-tab-bar-options';

export default function GuestTabsLayout() {
  const { safeAreaInsets, screenOptions } = useTabBarOptions();

  return (
    <Tabs safeAreaInsets={safeAreaInsets} screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'My Concierge',
          tabBarIcon: ({ color, size }) => (
            <Sparkles color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="rsvp"
        options={{
          title: 'RSVP & Stay',
          tabBarIcon: ({ color, size }) => (
            <CalendarCheck color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="documents"
        options={{
          title: 'Tickets & IDs',
          tabBarIcon: ({ color, size }) => (
            <FileCheck2 color={color} size={size ?? 18} />
          ),
        }}
      />
    </Tabs>
  );
}
