import { router } from 'expo-router';
import { Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useResponsive } from '@/hooks/use-responsive';

export function RoleHeader({
  badge,
  subtitle,
  title,
  rightSlot,
  showThemeToggle = false,
  showRoleSwitcher = false,
}) {
  const { contentMaxWidth, horizontalPadding, isSmallPhone } = useResponsive();

  return (
    <SafeAreaView edges={['top']} className="bg-navy-900 dark:bg-navy-950">
      <View
        style={{
          width: '100%',
          maxWidth: contentMaxWidth,
          alignSelf: 'center',
          paddingHorizontal: horizontalPadding,
          paddingVertical: isSmallPhone ? 10 : 12,
        }}
        className="flex-row items-center justify-between gap-2"
      >
        <View className="flex-1 min-w-0">
          <View className="flex-row items-center gap-1.5 flex-wrap">
            {badge ? (
              <View className="px-1.5 py-0.5 rounded bg-amber-500/20">
                <Text className="text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                  {badge}
                </Text>
              </View>
            ) : null}
            {subtitle ? (
              <Text className="text-[10px] text-slate-300" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          <Text
            className={`${isSmallPhone ? 'text-sm' : 'text-base'} font-bold text-white mt-0.5`}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5 shrink-0">
          {rightSlot}
          {showRoleSwitcher ? (
            <Pressable
              onPress={() => router.replace('/')}
              className="px-2.5 py-1.5 rounded-xl bg-white/15 border border-white/15"
            >
              <Text className="text-white font-bold text-[10px]">Roles</Text>
            </Pressable>
          ) : null}
          {showThemeToggle ? <ThemeToggle variant="icon" /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
