import { Text, View } from 'react-native';

export type StatTone = 'light' | 'amber' | 'emerald' | 'rose' | 'navy';
export type StatSurface = 'glass' | 'muted' | 'emerald' | 'amber' | 'rose';

const TONE_VALUE_CLASS: Record<StatTone, string> = {
  light: 'text-white',
  amber: 'text-amber-300',
  emerald: 'text-emerald-300',
  rose: 'text-rose-300',
  navy: 'text-navy-900 dark:text-white',
};

const SURFACE_CLASS: Record<StatSurface, string> = {
  glass: 'bg-white/10',
  muted:
    'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700',
  emerald:
    'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-700/50',
  amber:
    'bg-amber-50 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-700/50',
  rose: 'bg-rose-50 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-700/50',
};

export interface StatStripItem {
  label: string;
  value: string | number;
  tone?: StatTone;
  surface?: StatSurface;
  valueClassName?: string;
}

export interface StatStripProps {
  items: StatStripItem[];
  variant?: 'glass' | 'muted';
  className?: string;
}

export function StatStrip({
  items,
  variant = 'glass',
  className = '',
}: StatStripProps) {
  return (
    <View className={`flex-row gap-2 ${className}`}>
      {items.map((item) => {
        const boxClass =
          SURFACE_CLASS[item.surface || variant] || SURFACE_CLASS.glass;
        const valClass =
          item.valueClassName ||
          TONE_VALUE_CLASS[item.tone || (variant === 'glass' ? 'light' : 'navy')];
        const labelClass =
          variant === 'glass'
            ? 'text-slate-300'
            : 'text-slate-500 dark:text-slate-400';

        return (
          <View
            key={item.label}
            className={`flex-1 rounded-xl p-2 items-center ${boxClass}`}
          >
            <Text className={`text-sm font-extrabold ${valClass}`}>
              {item.value}
            </Text>
            <Text
              className={`text-[9.5px] font-semibold text-center ${labelClass}`}
            >
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
