import { Pressable, ScrollView, Text, View } from 'react-native';

export type ChipOption<T extends string = string> =
  | T
  | { value: T; label: string };

export interface ChipSelectorProps<T extends string = string> {
  items: ChipOption<T>[];
  selectedValue: T | T[];
  onSelect: (value: T) => void;
  accentTone?: 'navy' | 'amber';
  wrap?: boolean;
}

export function ChipSelector<T extends string = string>({
  items,
  selectedValue,
  onSelect,
  accentTone = 'navy',
  wrap = false,
}: ChipSelectorProps<T>) {
  const activeBg =
    accentTone === 'amber'
      ? 'bg-amber-500 border-amber-500'
      : 'bg-navy-900 dark:bg-amber-500 border-navy-900 dark:border-amber-500';
  const activeText =
    accentTone === 'amber'
      ? 'text-navy-950'
      : 'text-white dark:text-navy-950';

  const content = (
    <View className={`flex-row gap-1.5 ${wrap ? 'flex-wrap' : ''}`}>
      {items.map((item) => {
        const value = typeof item === 'string' ? item : item.value;
        const label = typeof item === 'string' ? item : item.label;
        const active = Array.isArray(selectedValue)
          ? selectedValue.includes(value)
          : selectedValue === value;

        return (
          <Pressable
            key={value}
            onPress={() => onSelect(value)}
            className={`px-3 py-1.5 rounded-xl border ${
              active
                ? activeBg
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Text
              className={`text-[10.5px] font-bold ${
                active ? activeText : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  if (wrap) return content;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {content}
    </ScrollView>
  );
}
