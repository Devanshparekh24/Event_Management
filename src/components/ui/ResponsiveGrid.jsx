import { Children } from 'react';
import { View } from 'react-native';

import { useResponsive } from '@/hooks/use-responsive';

export function ResponsiveGrid({
  children,
  columns,
  phoneColumns = 1,
  tabletColumns = 2,
  desktopColumns,
  gap = 10,
}) {
  const { isDesktop, isWide } = useResponsive();

  const resolvedColumns =
    columns ??
    (isDesktop
      ? (desktopColumns ?? tabletColumns)
      : isWide
        ? tabletColumns
        : phoneColumns);

  const items = Children.toArray(children);

  if (resolvedColumns <= 1) {
    return <View style={{ gap }}>{items}</View>;
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -(gap / 2),
      }}
    >
      {items.map((child, idx) => (
        <View
          key={child?.key ?? idx}
          style={{
            width: `${100 / resolvedColumns}%`,
            paddingHorizontal: gap / 2,
            marginBottom: gap,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
