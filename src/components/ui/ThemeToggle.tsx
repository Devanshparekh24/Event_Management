import { Monitor, Moon, Sun } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { useThemeControl } from '@/context/theme-context';
import type { ThemePreference } from '@/types/models';

export interface ThemeToggleProps {
  variant?: 'icon' | 'segmented';
}

export function ThemeToggle({ variant = 'icon' }: ThemeToggleProps) {
  const { isDark, preference, setThemeMode, toggleTheme } = useThemeControl();

  if (variant === 'segmented') {
    const options: {
      id: ThemePreference;
      label: string;
      Icon: typeof Sun;
    }[] = [
      { id: 'light', label: 'Light', Icon: Sun },
      { id: 'dark', label: 'Dark', Icon: Moon },
      { id: 'system', label: 'Auto', Icon: Monitor },
    ];

    return (
      <View className="flex-row bg-slate-200/80 dark:bg-slate-800 p-1 rounded-xl gap-1">
        {options.map((opt) => {
          const active = preference === opt.id;
          const Icon = opt.Icon;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setThemeMode(opt.id)}
              className={`flex-1 py-1.5 px-2 rounded-lg flex-row items-center justify-center gap-1 ${
                active ? 'bg-navy-900 dark:bg-amber-500' : ''
              }`}
            >
              <Icon
                size={13}
                color={
                  active
                    ? isDark
                      ? '#0F213E'
                      : '#FBBF24'
                    : isDark
                      ? '#94A3B8'
                      : '#475569'
                }
              />
              <Text
                className={`text-[11px] font-bold ${
                  active
                    ? 'text-white dark:text-navy-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityLabel="Toggle color theme"
      className="p-2 rounded-xl bg-white/15 border border-white/15"
    >
      {isDark ? (
        <Sun color="#FCD34D" size={14} />
      ) : (
        <Moon color="#FFFFFF" size={14} />
      )}
    </Pressable>
  );
}
