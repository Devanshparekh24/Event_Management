import { Tabs } from 'expo-router/js-tabs';
import {
  Building2,
  Car,
  Settings,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react-native';

import { useTabBarOptions } from '@/hooks/use-tab-bar-options';

export default function VendorTabsLayout() {
  const { safeAreaInsets, screenOptions } = useTabBarOptions({
    compactLabel: true,
  });

  return (
    <Tabs safeAreaInsets={safeAreaInsets} screenOptions={screenOptions}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Chief Coord',
          tabBarIcon: ({ color, size }) => (
            <ShieldCheck color={color} size={size ?? 17} />
          ),
        }}
      />
      <Tabs.Screen
        name="transport"
        options={{
          title: 'Transport',
          tabBarIcon: ({ color, size }) => (
            <Car color={color} size={size ?? 17} />
          ),
        }}
      />
      <Tabs.Screen
        name="hotel"
        options={{
          title: 'Hotel',
          tabBarIcon: ({ color, size }) => (
            <Building2 color={color} size={size ?? 17} />
          ),
        }}
      />
      <Tabs.Screen
        name="caterer"
        options={{
          title: 'Caterer',
          tabBarIcon: ({ color, size }) => (
            <Utensils color={color} size={size ?? 17} />
          ),
        }}
      />
      <Tabs.Screen
        name="production"
        options={{
          title: 'Decor/AV',
          tabBarIcon: ({ color, size }) => (
            <Sparkles color={color} size={size ?? 17} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile/Reg',
          tabBarIcon: ({ color, size }) => (
            <Settings color={color} size={size ?? 17} />
          ),
        }}
      />
    </Tabs>
  );
}
