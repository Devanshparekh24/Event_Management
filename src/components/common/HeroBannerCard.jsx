import { Text, View } from 'react-native';

export function HeroBannerCard({
  badge,
  rightBadge,
  title,
  subtitle,
  footer,
  icon,
  roundedClass = 'rounded-2xl',
  paddingClass = 'p-4',
  children,
}) {
  return (
    <View
      className={`bg-navy-900 dark:bg-navy-950 ${roundedClass} ${paddingClass} gap-2 border border-navy-800`}
    >
      {(badge || rightBadge || icon) ? (
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-1.5 flex-1">
            {badge ? (
              <Text className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                {badge}
              </Text>
            ) : null}
          </View>
          {rightBadge ? (
            <Text className="text-[10px] font-bold text-emerald-300">
              {rightBadge}
            </Text>
          ) : null}
          {icon}
        </View>
      ) : null}

      {title ? (
        <Text className="text-base font-extrabold text-white">{title}</Text>
      ) : null}

      {subtitle ? (
        <Text className="text-[11px] text-slate-300">{subtitle}</Text>
      ) : null}

      {children}

      {footer ? (
        <Text className="text-[11px] text-amber-200 mt-0.5">{footer}</Text>
      ) : null}
    </View>
  );
}
