import type { ReactNode } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

import { useResponsive } from '@/hooks/use-responsive';

export interface SectionCardProps {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  title?: string;
}

export function SectionCard({
  children,
  className = '',
  style,
}: SectionCardProps) {
  const { isSmallPhone, isWide } = useResponsive();

  return (
    <View
      style={[
        {
          padding: isWide ? 18 : isSmallPhone ? 13 : 15,
        },
        style,
      ]}
      className={`bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200/75 dark:border-slate-800 shadow-sm ${className}`}
    >
      {children}
    </View>
  );
}
