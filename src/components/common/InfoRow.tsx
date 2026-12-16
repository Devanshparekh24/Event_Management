import { Text, View } from 'react-native';

export type InfoRowTone = 'default' | 'emerald' | 'rose' | 'amber';

const TONE_TEXT: Record<InfoRowTone, string> = {
  default: 'text-slate-900 dark:text-white',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  rose: 'text-rose-600 dark:text-rose-400',
  amber: 'text-amber-700 dark:text-amber-400',
};

export interface InfoRowProps {
  label: string;
  value: string | number;
  tone?: InfoRowTone;
}

export function InfoRow({ label, value, tone = 'default' }: InfoRowProps) {
  return (
    <View className="flex-row items-center justify-between gap-2">
      <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">
        {label}
      </Text>
      <Text
        className={`text-xs font-extrabold ${TONE_TEXT[tone] || TONE_TEXT.default}`}
      >
        {value}
      </Text>
    </View>
  );
}
