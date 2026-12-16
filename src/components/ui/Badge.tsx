import { Text, View } from 'react-native';

export type BadgeTone =
  | 'navy'
  | 'gold'
  | 'amber'
  | 'emerald'
  | 'rose'
  | 'indigo'
  | 'teal'
  | 'neutral';

const TONE_MAP: Record<BadgeTone, { box: string; text: string }> = {
  navy: {
    box: 'bg-navy-50 dark:bg-navy-900/60',
    text: 'text-navy-900 dark:text-amber-300',
  },
  gold: {
    box: 'bg-amber-100 dark:bg-amber-500/20',
    text: 'text-amber-900 dark:text-amber-300',
  },
  amber: {
    box: 'bg-amber-100 dark:bg-amber-500/20',
    text: 'text-amber-900 dark:text-amber-300',
  },
  emerald: {
    box: 'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-700/50',
    text: 'text-emerald-800 dark:text-emerald-300',
  },
  rose: {
    box: 'bg-rose-50 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-700/50',
    text: 'text-rose-700 dark:text-rose-300',
  },
  indigo: {
    box: 'bg-indigo-50 dark:bg-indigo-500/20',
    text: 'text-indigo-700 dark:text-indigo-300',
  },
  teal: {
    box: 'bg-teal-50 dark:bg-teal-500/20',
    text: 'text-teal-700 dark:text-teal-300',
  },
  neutral: {
    box: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-700 dark:text-slate-300',
  },
};

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ label, tone = 'neutral', className = '' }: BadgeProps) {
  const styles = TONE_MAP[tone] || TONE_MAP.neutral;
  return (
    <View className={`px-2 py-0.5 rounded-lg ${styles.box} ${className}`}>
      <Text className={`text-[10px] font-bold ${styles.text}`}>{label}</Text>
    </View>
  );
}
