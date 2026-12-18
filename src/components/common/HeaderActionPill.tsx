import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { AMBER_RIPPLE } from '@/constants/ui-styles';

export interface HeaderActionPillProps {
  label: string;
  icon?: ReactNode;
  onPress: () => void;
}

export function HeaderActionPill({
  label,
  icon,
  onPress,
}: HeaderActionPillProps) {
  return (
    <TouchableRipple
      borderless
      onPress={onPress}
      rippleColor={AMBER_RIPPLE}
      className="bg-amber-500 px-3 py-1.5 rounded-full overflow-hidden"
    >
      <View className="flex-row items-center gap-1">
        {icon}
        <Text className="text-navy-950 font-extrabold text-[10.5px]">
          {label}
        </Text>
      </View>
    </TouchableRipple>
  );
}
