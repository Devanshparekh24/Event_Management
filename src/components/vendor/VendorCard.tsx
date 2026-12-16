import { Camera, Clock } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import type { VendorItem } from '@/types/models';
import { formatInr } from '@/utils/formatters';

export interface VendorCardProps {
  vendor: VendorItem;
  onToggleDone?: (vendorId: string) => void;
}

export function VendorCard({ vendor, onToggleDone }: VendorCardProps) {
  const serviceBadges =
    vendor.services && vendor.services.length > 0
      ? vendor.services
      : [vendor.category];

  return (
    <SectionCard className="gap-2">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-1">
          <View className="flex-row flex-wrap gap-1">
            {serviceBadges.map((srv) => (
              <Badge key={srv} label={srv} tone="gold" />
            ))}
          </View>
          <Text className="text-xs font-extrabold text-slate-900 dark:text-white">
            {vendor.name}
          </Text>
          <Text className="text-[10px] text-slate-500 dark:text-slate-400">
            {vendor.contact} • {vendor.phone}
            {vendor.city ? ` • ${vendor.city}` : ''}
          </Text>
        </View>

        <View className="items-end">
          <Text className="text-[10px] font-bold text-slate-700 dark:text-slate-200">
            {formatInr(vendor.quote)}
          </Text>
          <Text className="text-[9px] font-semibold text-amber-700 dark:text-amber-400">
            Bal: {formatInr(vendor.quote - vendor.paid)}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <View className="flex-1">
          <Text
            className="text-[10px] font-semibold text-slate-700 dark:text-slate-300"
            numberOfLines={1}
          >
            {vendor.task}
          </Text>
          <Text className="text-[10px] text-slate-400">Due: {vendor.due}</Text>
        </View>
        {onToggleDone ? (
          <Pressable
            onPress={() => onToggleDone(vendor.id)}
            className={`px-2.5 py-1 rounded-xl border flex-row items-center gap-1 ${
              vendor.done
                ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-700/50'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
          >
            {vendor.done ? (
              <Camera color="#10B981" size={12} />
            ) : (
              <Clock color="#64748B" size={12} />
            )}
            <Text
              className={`text-[10px] font-bold ${
                vendor.done
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              {vendor.done ? 'Photo Verified ✓' : 'Mark Done'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </SectionCard>
  );
}
