import { Pencil, Trash2 } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { DANGER_RIPPLE, getNeutralRipple } from '@/constants/ui-styles';
import { useThemeControl } from '@/context/theme-context';

export interface CardActionButtonsProps {
  onEdit?: () => void;
  onDelete?: () => void;
  variant?: 'pill' | 'icon';
  editLabel?: string;
  deleteLabel?: string;
  itemName?: string;
  size?: 'sm' | 'md';
}

export function CardActionButtons({
  onEdit,
  onDelete,
  variant = 'pill',
  editLabel = 'Edit',
  deleteLabel = 'Delete',
  itemName = 'item',
  size = 'sm',
}: CardActionButtonsProps) {
  const { isDark } = useThemeControl();

  if (!onEdit && !onDelete) return null;

  const isIconOnly = variant === 'icon';
  const iconSize = size === 'md' ? 15 : variant === 'icon' ? 14 : 12;
  const iconBoxSize = size === 'md' ? 'w-10 h-10' : 'w-8 h-8';

  return (
    <View className="flex-row items-center gap-1.5">
      {onEdit ? (
        <TouchableRipple
          borderless
          onPress={onEdit}
          rippleColor={getNeutralRipple(isDark)}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${itemName}`}
          className={
            isIconOnly
              ? `${iconBoxSize} rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 items-center justify-center overflow-hidden`
              : 'px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden'
          }
        >
          {isIconOnly ? (
            <Pencil color={isDark ? '#E2E8F0' : '#1B365D'} size={iconSize} />
          ) : (
            <View className="flex-row items-center gap-1">
              <Pencil color={isDark ? '#E2E8F0' : '#1B365D'} size={iconSize} />
              <Text className="text-[10.5px] font-bold text-navy-900 dark:text-slate-200">
                {editLabel}
              </Text>
            </View>
          )}
        </TouchableRipple>
      ) : null}

      {onDelete ? (
        <TouchableRipple
          borderless
          onPress={onDelete}
          rippleColor={DANGER_RIPPLE}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${itemName}`}
          className={
            isIconOnly
              ? `${iconBoxSize} rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 items-center justify-center overflow-hidden`
              : 'px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 overflow-hidden'
          }
        >
          {isIconOnly ? (
            <Trash2 color={isDark ? '#FB7185' : '#E11D48'} size={iconSize} />
          ) : (
            <View className="flex-row items-center gap-1">
              <Trash2 color={isDark ? '#FB7185' : '#E11D48'} size={iconSize} />
              <Text className="text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                {deleteLabel}
              </Text>
            </View>
          )}
        </TouchableRipple>
      ) : null}
    </View>
  );
}
