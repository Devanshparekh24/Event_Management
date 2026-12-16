import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

export interface HeroBannerCardProps {
  badge?: string;
  rightBadge?: string;
  title?: string;
  subtitle?: string;
  footer?: string;
  icon?: ReactNode;
  roundedClass?: string;
  paddingClass?: string;
  children?: ReactNode;
}

export function HeroBannerCard({
  badge,
  rightBadge,
  title,
  subtitle,
  footer,
  icon,
  roundedClass = 'rounded-3xl',
  paddingClass = 'p-4',
  children,
}: HeroBannerCardProps) {
  return (
    <View
      className={`relative overflow-hidden bg-navy-900 dark:bg-navy-950 ${roundedClass} ${paddingClass} gap-2.5 border border-navy-800/90 shadow-md`}
    >
      <View
        pointerEvents="none"
        className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-amber-400/10"
      />
      <View
        pointerEvents="none"
        className="absolute -left-10 -bottom-12 w-32 h-32 rounded-full bg-indigo-400/10"
      />

      {badge || rightBadge || icon ? (
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-1.5 flex-1">
            {badge ? (
              <View className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/25 flex-row items-center gap-1">
                <View className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <Text className="text-[9.5px] font-extrabold uppercase tracking-wider text-amber-300">
                  {badge}
                </Text>
              </View>
            ) : null}
          </View>
          {rightBadge ? (
            <View className="px-2 py-0.5 rounded-full bg-emerald-500/20">
              <Text className="text-[10px] font-bold text-emerald-300">
                {rightBadge}
              </Text>
            </View>
          ) : null}
          {icon}
        </View>
      ) : null}

      {title ? (
        <Text className="text-lg font-extrabold text-white tracking-tight">
          {title}
        </Text>
      ) : null}

      {subtitle ? (
        <Text className="text-[11.5px] text-slate-300 leading-relaxed">
          {subtitle}
        </Text>
      ) : null}

      {children}

      {footer ? (
        <Text className="text-[11px] text-amber-200/90 mt-0.5 font-medium">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}
