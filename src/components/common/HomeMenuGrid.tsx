import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ListSection } from '@/components/ui/ListSection';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { useThemeControl } from '@/context/theme-context';

export interface HomeMenuItem<T extends string = string> {
  key: T;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: BadgeTone;
  Icon: LucideIcon;
  iconColor?: string;
  iconBgClass?: string;
}

export interface HomeMenuGridProps<T extends string = string> {
  title?: string;
  items: HomeMenuItem<T>[];
  onSelect: (key: T) => void;
  phoneColumns?: number;
  tabletColumns?: number;
}

export function HomeMenuGrid<T extends string = string>({
  title = 'Workspace Menu',
  items = [],
  onSelect,
  phoneColumns = 2,
  tabletColumns = 3,
}: HomeMenuGridProps<T>) {
  const { isDark } = useThemeControl();

  return (
    <ListSection title={title}>
      <ResponsiveGrid
        phoneColumns={phoneColumns}
        tabletColumns={tabletColumns}
        gap={10}
      >
        {items.map((item) => {
          const MenuIcon = item.Icon;
          return (
            <TouchableRipple
              key={item.key}
              borderless
              onPress={() => onSelect(item.key)}
              rippleColor={
                isDark ? 'rgba(255,255,255,0.12)' : 'rgba(27,54,93,0.1)'
              }
              className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-3.5"
            >
              <View className="gap-2">
                <View className="flex-row items-center justify-between gap-2">
                  <View
                    className={`w-9 h-9 rounded-xl items-center justify-center ${
                      item.iconBgClass || 'bg-navy-50 dark:bg-navy-900/60'
                    }`}
                  >
                    <MenuIcon color={item.iconColor || '#1B365D'} size={17} />
                  </View>
                  {item.badge ? (
                    <Badge label={item.badge} tone={item.badgeTone || 'navy'} />
                  ) : (
                    <ChevronRight
                      color={isDark ? '#64748B' : '#94A3B8'}
                      size={15}
                    />
                  )}
                </View>

                <View>
                  <Text
                    className="text-xs font-extrabold text-navy-900 dark:text-white"
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  {item.subtitle ? (
                    <Text
                      className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5"
                      numberOfLines={2}
                    >
                      {item.subtitle}
                    </Text>
                  ) : null}
                </View>
              </View>
            </TouchableRipple>
          );
        })}
      </ResponsiveGrid>
    </ListSection>
  );
}
