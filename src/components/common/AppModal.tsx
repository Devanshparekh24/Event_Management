import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeControl } from '@/context/theme-context';
import { useResponsive } from '@/hooks/use-responsive';

export interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: ReactNode;
  placement?: 'sheet' | 'center';
  scrollable?: boolean;
  dismissOnBackdropPress?: boolean;
  footer?: ReactNode;
  contentClassName?: string;
  children: ReactNode;
}

/**
 * Reusable cross-platform modal dialog / bottom sheet for in-screen forms and previews.
 */
export function AppModal({
  visible,
  onClose,
  title,
  subtitle,
  badge,
  icon,
  placement = 'sheet',
  scrollable = true,
  dismissOnBackdropPress = true,
  footer,
  contentClassName = '',
  children,
}: AppModalProps) {
  const { isDark } = useThemeControl();
  const { formMaxWidth, horizontalPadding } = useResponsive();
  const insets = useSafeAreaInsets();
  const isSheet = placement === 'sheet';

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isSheet ? 'slide' : 'fade'}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View
          style={{
            paddingHorizontal: isSheet ? 0 : horizontalPadding,
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: isSheet ? 0 : Math.max(insets.bottom, 16),
          }}
          className={`flex-1 ${
            isSheet ? 'justify-end items-center' : 'justify-center items-center'
          }`}
        >
          <Pressable
            onPress={dismissOnBackdropPress ? onClose : undefined}
            accessibilityLabel="Dismiss modal backdrop"
            className="absolute inset-0 bg-slate-950/65"
          />

          <View
            style={{
              width: '100%',
              maxWidth: formMaxWidth,
              maxHeight: '88%',
            }}
            className={`overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl ${
              isSheet ? 'rounded-t-3xl border-b-0' : 'rounded-3xl'
            }`}
          >
            <View className="bg-navy-900 dark:bg-navy-950 px-4 pb-3.5 pt-2.5 border-b border-white/10">
              {isSheet ? (
                <View className="w-10 h-1 rounded-full bg-white/30 self-center mb-2.5" />
              ) : null}
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-row items-center gap-2.5 flex-1">
                  {icon ? (
                    <View className="w-9 h-9 rounded-xl bg-white/10 items-center justify-center">
                      {icon}
                    </View>
                  ) : null}
                  <View className="flex-1">
                    {badge ? (
                      <Text className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                        {badge}
                      </Text>
                    ) : null}
                    <Text
                      numberOfLines={1}
                      className="text-sm font-extrabold text-white"
                    >
                      {title}
                    </Text>
                    {subtitle ? (
                      <Text
                        numberOfLines={1}
                        className="text-[11px] text-slate-300 mt-0.5"
                      >
                        {subtitle}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <TouchableRipple
                  borderless
                  onPress={onClose}
                  rippleColor="rgba(255, 255, 255, 0.25)"
                  accessibilityRole="button"
                  accessibilityLabel="Close modal"
                  className="w-8 h-8 rounded-full bg-white/15 items-center justify-center"
                >
                  <X color={isDark ? '#F8FAFC' : '#FFFFFF'} size={16} />
                </TouchableRipple>
              </View>
            </View>

            {scrollable ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  paddingBottom: footer
                    ? 16
                    : isSheet
                      ? Math.max(insets.bottom, 16)
                      : 16,
                }}
                className={`px-4 pt-4 ${contentClassName}`}
              >
                {children}
              </ScrollView>
            ) : (
              <View
                style={{
                  paddingBottom: footer
                    ? 16
                    : isSheet
                      ? Math.max(insets.bottom, 16)
                      : 16,
                }}
                className={`px-4 pt-4 ${contentClassName}`}
              >
                {children}
              </View>
            )}

            {footer ? (
              <View
                style={{
                  paddingBottom: isSheet ? Math.max(insets.bottom, 12) : 14,
                }}
                className="px-4 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900"
              >
                {footer}
              </View>
            ) : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
