import { Tabs } from 'expo-router/js-tabs';
import {
  Briefcase,
  CalendarPlus,
  CarFront,
  LayoutDashboard,
  Users,
  Utensils,
} from 'lucide-react-native';

import { useTabBarOptions } from '@/hooks/use-tab-bar-options';

export default function HostTabsLayout() {
  const { safeAreaInsets, screenOptions } = useTabBarOptions();

  return (
    <Tabs safeAreaInsets={safeAreaInsets} screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="sub-events"
        options={{
          title: 'Sub-Events',
          tabBarIcon: ({ color, size }) => (
            <CalendarPlus color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="guests"
        options={{
          title: 'Guests',
          tabBarIcon: ({ color, size }) => (
            <Users color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="operations"
        options={{
          title: 'Pickup/Room',
          tabBarIcon: ({ color, size }) => (
            <CarFront color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="caterer"
        options={{
          title: 'Caterer',
          tabBarIcon: ({ color, size }) => (
            <Utensils color={color} size={size ?? 18} />
          ),
        }}
      />
      <Tabs.Screen
        name="vendors"
        options={{
          title: 'Vendors',
          tabBarIcon: ({ color, size }) => (
            <Briefcase color={color} size={size ?? 18} />
          ),
        }}
      />
    </Tabs>
  );
}
