import {
  CalendarPlus,
  CarFront,
  ChevronRight,
  Pencil,
  Phone,
  Trash2,
  Users,
} from 'lucide-react-native';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import type { VehicleItem, VehicleStatus } from '@/types/models';

export const VEHICLE_STATUS_META: Record<
  VehicleStatus,
  { label: string; tone: BadgeTone }
> = {
  AVAILABLE: { label: 'Available', tone: 'emerald' },
  ON_TRIP: { label: 'On Trip', tone: 'indigo' },
  MAINTENANCE: { label: 'Maintenance', tone: 'rose' },
};

export interface VehicleCardProps {
  vehicle: VehicleItem;
  tripCount?: number;
  onPress: () => void;
  onAssignGuest?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function VehicleCard({
  vehicle,
  tripCount = 0,
  onPress,
  onAssignGuest,
  onEdit,
  onDelete,
}: VehicleCardProps) {
  const { isDark } = useThemeControl();
  const statusMeta =
    VEHICLE_STATUS_META[vehicle.status] || VEHICLE_STATUS_META.AVAILABLE;

  return (
    <SectionCard className="p-0 overflow-hidden">
      <TouchableRipple
        borderless
        onPress={onPress}
        rippleColor={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(27,54,93,0.08)'}
        className="p-3.5"
      >
        <View className="gap-2.5">
          <View className="flex-row items-start justify-between gap-2.5">
            <View className="flex-row items-start gap-2.5 flex-1">
              <View className="w-10 h-10 rounded-2xl bg-navy-900 dark:bg-navy-800 items-center justify-center">
                <CarFront color="#FBBF24" size={19} />
              </View>
              <View className="flex-1 gap-0.5">
                <Text
                  numberOfLines={1}
                  className="text-xs font-extrabold text-slate-900 dark:text-white"
                >
                  {vehicle.name}
                </Text>
                <View className="flex-row items-center gap-1.5 flex-wrap">
                  <Badge label={vehicle.plateNo} tone="navy" />
                  <Text className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    {vehicle.category}
                  </Text>
                </View>
              </View>
            </View>

            <Badge
              label={statusMeta.label}
              tone={statusMeta.tone}
              className="rounded-full"
            />
          </View>

          <View className="flex-row items-center gap-2 flex-wrap px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70">
            <View className="flex-row items-center gap-1">
              <Users color={isDark ? '#FBBF24' : '#1B365D'} size={12} />
              <Text className="text-[10.5px] font-extrabold text-navy-900 dark:text-white">
                {vehicle.seats} Seats
              </Text>
            </View>
            <Text className="text-slate-300 dark:text-slate-600">•</Text>
            <Text className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
              {vehicle.fuelType} • {vehicle.acType}
            </Text>
            {tripCount > 0 ? (
              <>
                <Text className="text-slate-300 dark:text-slate-600">•</Text>
                <Text className="text-[10.5px] font-bold text-indigo-700 dark:text-indigo-300">
                  {tripCount} {tripCount === 1 ? 'Trip' : 'Trips'}
                </Text>
              </>
            ) : null}
          </View>

          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-1.5 flex-1">
              <Phone color="#94A3B8" size={11} />
              <Text
                numberOfLines={1}
                className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 flex-1"
              >
                {vehicle.driverName} ({vehicle.driverPhone})
              </Text>
            </View>
            <View className="flex-row items-center gap-0.5">
              <Text className="text-[10.5px] font-extrabold text-navy-900 dark:text-amber-300">
                Details
              </Text>
              <ChevronRight
                color={isDark ? '#FBBF24' : '#1B365D'}
                size={14}
              />
            </View>
          </View>
        </View>
      </TouchableRipple>

      {onAssignGuest || onEdit || onDelete ? (
        <View className="flex-row items-center justify-between gap-2 px-3.5 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
          {onAssignGuest ? (
            <TouchableRipple
              borderless
              onPress={onAssignGuest}
              rippleColor="rgba(15, 33, 62, 0.16)"
              accessibilityRole="button"
              accessibilityLabel={`Assign guest to ${vehicle.name}`}
              className="px-2.5 py-1 rounded-xl bg-amber-500 overflow-hidden"
            >
              <View className="flex-row items-center gap-1">
                <CalendarPlus color="#0F213E" size={12} />
                <Text className="text-[10.5px] font-extrabold text-navy-950">
                  Assign Guest
                </Text>
              </View>
            </TouchableRipple>
          ) : (
            <Text
              numberOfLines={1}
              className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex-1"
            >
              {vehicle.ownerAgency}
            </Text>
          )}
          <View className="flex-row items-center gap-1.5">
            {onEdit ? (
              <TouchableRipple
                borderless
                onPress={onEdit}
                rippleColor={
                  isDark ? 'rgba(255,255,255,0.14)' : 'rgba(27,54,93,0.12)'
                }
                accessibilityRole="button"
                accessibilityLabel={`Edit ${vehicle.name}`}
                className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden"
              >
                <View className="flex-row items-center gap-1">
                  <Pencil color={isDark ? '#E2E8F0' : '#1B365D'} size={12} />
                  <Text className="text-[10.5px] font-bold text-navy-900 dark:text-slate-200">
                    Edit
                  </Text>
                </View>
              </TouchableRipple>
            ) : null}
            {onDelete ? (
              <TouchableRipple
                borderless
                onPress={onDelete}
                rippleColor="rgba(225,29,72,0.16)"
                accessibilityRole="button"
                accessibilityLabel={`Delete ${vehicle.name}`}
                className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 overflow-hidden"
              >
                <View className="flex-row items-center gap-1">
                  <Trash2
                    color={isDark ? '#FB7185' : '#E11D48'}
                    size={12}
                  />
                  <Text className="text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                    Delete
                  </Text>
                </View>
              </TouchableRipple>
            ) : null}
          </View>
        </View>
      ) : null}
    </SectionCard>
  );
}
