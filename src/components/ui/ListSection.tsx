import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export interface ListSectionProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
}

export function ListSection({
  title,
  actionLabel,
  onAction,
  children,
}: ListSectionProps) {
  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between px-1">
        <Text className="text-xs font-extrabold uppercase tracking-wider text-navy-900 dark:text-slate-200">
          {title}
        </Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            className="px-2.5 py-1 rounded-lg bg-amber-500"
          >
            <Text className="text-navy-950 font-extrabold text-[10px]">
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}
