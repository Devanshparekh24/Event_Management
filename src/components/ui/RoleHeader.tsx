import { router } from 'expo-router';
import { ArrowLeft, LayoutGrid } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { EVENT_MASTER_ROUTE } from '@/screens/auth/auth-shared';
import { useResponsive } from '@/hooks/use-responsive';

export interface RoleHeaderProps {
  badge?: string;
  subtitle?: string;
  title: string;
  rightSlot?: ReactNode;
  showBack?: boolean;
  showThemeToggle?: boolean;
  showRoleSwitcher?: boolean;
}

export function RoleHeader({
  badge,
  subtitle,
  title,
  rightSlot,
  showBack = false,
  showThemeToggle = false,
  showRoleSwitcher = false,
}: RoleHeaderProps) {
  const { contentMaxWidth, horizontalPadding, isSmallPhone } = useResponsive();

  return (
    <SafeAreaView
      edges={['top']}
      className="bg-navy-900 dark:bg-navy-950 border-b border-white/10"
    >
      <View
        style={{
          width: '100%',
          maxWidth: contentMaxWidth,
          alignSelf: 'center',
          paddingHorizontal: horizontalPadding,
          paddingVertical: isSmallPhone ? 10 : 13,
        }}
        className="flex-row items-center justify-between gap-2.5"
      >
        {showBack ? (
          <Pressable
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/')
            }
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="w-8 h-8 rounded-full bg-white/15 border border-white/15 items-center justify-center shrink-0"
          >
            <ArrowLeft color="#FFFFFF" size={16} />
          </Pressable>
        ) : null}
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-1.5 flex-wrap">
            {badge ? (
              <View className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/25 flex-row items-center gap-1">
                <View className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <Text className="text-amber-300 text-[9.5px] font-extrabold uppercase tracking-wider">
                  {badge}
                </Text>
              </View>
            ) : null}
            {subtitle ? (
              <Text
                className="text-[10.5px] text-slate-300 font-medium"
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
          <Text
            className={`${isSmallPhone ? 'text-sm' : 'text-base'} font-extrabold text-white mt-1 tracking-tight`}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5 shrink-0">
          {rightSlot}
          {showRoleSwitcher ? (
            <Pressable
              onPress={() => router.replace(EVENT_MASTER_ROUTE)}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 flex-row items-center gap-1"
            >
              <LayoutGrid color="#FCD34D" size={12} />
              <Text className="text-white font-bold text-[10px]">Events</Text>
            </Pressable>
          ) : null}
          {showThemeToggle ? <ThemeToggle variant="icon" /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
