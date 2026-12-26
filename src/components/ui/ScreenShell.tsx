import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ResponsiveContainer } from '@/components/ui/ResponsiveContainer';
import { RoleHeader } from '@/components/ui/RoleHeader';

export interface ScreenShellProps {
  badge?: string;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  showBack?: boolean;
  showThemeToggle?: boolean;
  showRoleSwitcher?: boolean;
  narrow?: boolean;
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  gap?: number;
  contentClassName?: string;
  children: ReactNode;
}

export function ScreenShell({
  badge,
  title,
  subtitle,
  rightSlot,
  showBack = false,
  showThemeToggle = true,
  showRoleSwitcher = false,
  narrow = false,
  scroll = true,
  keyboardAvoiding = false,
  refreshing = false,
  onRefresh,
  gap = 12,
  contentClassName = '',
  children,
}: ScreenShellProps) {
  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <RoleHeader
        badge={badge}
        title={title}
        subtitle={subtitle}
        rightSlot={rightSlot}
        showBack={showBack}
        showThemeToggle={showThemeToggle}
        showRoleSwitcher={showRoleSwitcher}
      />
      <ResponsiveContainer
        narrow={narrow}
        scroll={scroll}
        keyboardAvoiding={keyboardAvoiding}
        refreshing={refreshing}
        onRefresh={onRefresh}
        gap={gap}
        contentClassName={contentClassName}
      >
        {children}
      </ResponsiveContainer>
    </View>
  );
}
