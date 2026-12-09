import { Pressable, Text, View } from 'react-native';

export function SegmentedTabs({
  options,
  value,
  onChange,
  activeTone = 'navy',
  className = '',
}) {
  const activeBg =
    activeTone === 'amber'
      ? 'bg-amber-500'
      : 'bg-navy-900 dark:bg-amber-500';
  const activeText =
    activeTone === 'amber'
      ? 'text-navy-950'
      : 'text-white dark:text-navy-950';

  return (
    <View
      className={`flex-row gap-1.5 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-2xl ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const toneBg =
          active && opt.tone === 'amber' ? 'bg-amber-500' : active ? activeBg : '';
        const toneText =
          active && opt.tone === 'amber'
            ? 'text-navy-950'
            : active
              ? activeText
              : 'text-slate-600 dark:text-slate-300';

        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            className={`flex-1 py-2 px-2 rounded-xl flex-row items-center justify-center gap-1 ${toneBg}`}
          >
            {opt.icon}
            <Text className={`text-xs font-bold ${toneText}`}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
