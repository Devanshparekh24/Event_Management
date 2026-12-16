import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ResponsiveContainer } from '@/components/ui/ResponsiveContainer';
import { useThemeControl } from '@/context/theme-context';
import { useResponsive } from '@/hooks/use-responsive';

export interface ModalShellProps {
  title: string;
  subtitle?: string;
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  gap?: number;
  contentClassName?: string;
  children: ReactNode;
}

export function ModalShell({
  title,
  subtitle,
  scroll = true,
  keyboardAvoiding = true,
  gap = 12,
  contentClassName = '',
  children,
}: ModalShellProps) {
  const { isDark } = useThemeControl();
  const { formMaxWidth, horizontalPadding } = useResponsive();

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      className="flex-1 bg-white dark:bg-slate-950"
    >
      <View className="bg-navy-900 dark:bg-navy-950 border-b border-navy-800 dark:border-slate-800">
        <View
          style={{
            width: '100%',
            maxWidth: formMaxWidth,
            alignSelf: 'center',
            paddingHorizontal: horizontalPadding,
          }}
          className="py-3 flex-row items-center justify-between gap-2"
        >
          <View className="flex-1">
            {subtitle ? (
              <Text className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {subtitle}
              </Text>
            ) : null}
            <Text className="text-sm font-extrabold text-white">{title}</Text>
          </View>
          <Pressable
            onPress={() => router.back()}
            className="w-8 h-8 rounded-full bg-white/15 items-center justify-center"
            accessibilityLabel="Close modal"
          >
            <X color={isDark ? '#F8FAFC' : '#FFFFFF'} size={16} />
          </Pressable>
        </View>
      </View>

      <ResponsiveContainer
        narrow
        scroll={scroll}
        keyboardAvoiding={keyboardAvoiding}
        gap={gap}
        contentClassName={contentClassName}
      >
        {children}
      </ResponsiveContainer>
    </SafeAreaView>
  );
}
