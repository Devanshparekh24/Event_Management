import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export interface SegmentedTabOption<T extends string = string> {
  value: T;
  label: string;
  tone?: 'amber' | 'default';
  icon?: ReactNode;
}

export interface SegmentedTabsProps<T extends string = string> {
  options: SegmentedTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  activeTone?: 'navy' | 'amber';
  className?: string;
}

export function SegmentedTabs<T extends string = string>({
  options,
  value,
  onChange,
  activeTone = 'navy',
  className = '',
}: SegmentedTabsProps<T>) {
  const activeBg =
    activeTone === 'amber'
      ? 'bg-amber-500 border-amber-500'
      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-700';
  const activeText =
    activeTone === 'amber'
      ? 'text-navy-950'
      : 'text-navy-900 dark:text-amber-300';

  return (
    <View
      className={`flex-row gap-1 bg-slate-200/80 dark:bg-slate-800/90 p-1 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const toneBg =
          active && opt.tone === 'amber'
            ? 'bg-amber-500 border-amber-500'
            : active
              ? activeBg
              : 'bg-transparent border-transparent';
        const toneText =
          active && opt.tone === 'amber'
            ? 'text-navy-950'
            : active
              ? activeText
              : 'text-slate-600 dark:text-slate-400';

        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={
              active
                ? {
                    shadowColor: '#0F172A',
                    shadowOpacity: 0.08,
                    shadowRadius: 4,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 1,
                  }
                : undefined
            }
            className={`flex-1 py-2 px-2.5 rounded-xl border flex-row items-center justify-center gap-1.5 ${toneBg}`}
          >
            {opt.icon}
            <Text
              numberOfLines={1}
              className={`text-[11px] font-bold ${toneText}`}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
