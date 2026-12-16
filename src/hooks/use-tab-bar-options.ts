import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeControl } from '@/context/theme-context';
import { useResponsive } from '@/hooks/use-responsive';

export function useTabBarOptions({
  compactLabel = false,
}: { compactLabel?: boolean } = {}) {
  const insets = useSafeAreaInsets();
  const { isSmallPhone, isWide } = useResponsive();
  const { colors } = useThemeControl();

  const bottomInset =
    Platform.OS === 'android'
      ? Math.max(insets.bottom, 12)
      : insets.bottom;
  const baseHeight = isWide ? 64 : 58;
  const labelSize = compactLabel
    ? isSmallPhone
      ? 8.5
      : isWide
        ? 11
        : 9.5
    : isSmallPhone
      ? 9
      : isWide
        ? 11
        : 10;

  return {
    safeAreaInsets: { bottom: bottomInset },
    screenOptions: {
      headerShown: false,
      tabBarHideOnKeyboard: true,
      tabBarActiveTintColor: colors.tabActive,
      tabBarInactiveTintColor: colors.tabInactive,
      tabBarLabelStyle: {
        fontSize: labelSize,
        fontWeight: '700' as const,
        letterSpacing: -0.2,
      },
      tabBarStyle: {
        backgroundColor: colors.tabBarBg,
        borderTopColor: colors.tabBarBorder,
        borderTopWidth: 1,
        elevation: 10,
        shadowColor: '#0F213E',
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
        height: baseHeight + bottomInset,
        paddingTop: 6,
        paddingBottom: Math.max(bottomInset, 6),
      },
    },
  };
}
