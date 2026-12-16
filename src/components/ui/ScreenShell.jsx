import { View } from 'react-native';

import { ResponsiveContainer } from '@/components/ui/ResponsiveContainer';
import { RoleHeader } from '@/components/ui/RoleHeader';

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
  gap = 12,
  contentClassName = '',
  children,
}) {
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
        gap={gap}
        contentClassName={contentClassName}
      >
        {children}
      </ResponsiveContainer>
    </View>
  );
}
