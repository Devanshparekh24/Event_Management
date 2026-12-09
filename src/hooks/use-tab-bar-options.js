import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeControl } from '@/context/theme-context';
import { useResponsive } from '@/hooks/use-responsive';

export function useTabBarOptions({ compactLabel = false } = {}) {
  const insets = useSafeAreaInsets();
  const { isSmallPhone, isWide } = useResponsive();
  const { colors } = useThemeControl();

  const bottomInset =
    Platform.OS === 'android'
      ? Math.max(insets.bottom, 12)
      : insets.bottom;
  const baseHeight = isWide ? 62 : 56;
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
        fontWeight: '700',
      },
      tabBarStyle: {
        backgroundColor: colors.tabBarBg,
        borderTopColor: colors.tabBarBorder,
        height: baseHeight + bottomInset,
        paddingTop: 6,
        paddingBottom: Math.max(bottomInset, 6),
      },
    },
  };
}
