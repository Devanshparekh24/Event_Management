import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { SectionCard } from '@/components/ui/SectionCard';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <SectionCard className="items-center py-6 gap-2">
      {icon ? (
        <View className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 items-center justify-center">
          {icon}
        </View>
      ) : null}
      <Text className="text-sm font-extrabold text-navy-900 dark:text-white text-center">
        {title}
      </Text>
      {subtitle ? (
        <Text className="text-xs text-slate-500 dark:text-slate-400 text-center">
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant="accent"
          size="md"
          fullWidth={false}
          className="mt-1"
        />
      ) : null}
    </SectionCard>
  );
}
