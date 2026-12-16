import { Camera } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import {
  useToggleVendorTaskMutation,
  useVendorsQuery,
} from '@/hooks/queries/use-vendor-queries';

export default function VendorProductionScreen() {
  const { data: vendors = [] } = useVendorsQuery();
  const toggleVendorMutation = useToggleVendorTaskMutation();

  const prodVendors = vendors.filter(
    (v) =>
      !['Venue', 'Caterer', 'Logistics & Car Rental'].includes(v.category),
  );

  return (
    <ScreenShell
      showBack
      badge="Decor / AV / Artists"
      subtitle="Upload photo proof upon milestone completion"
      title="Stage & Production"
    >
      <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
        {prodVendors.map((v) => (
          <SectionCard key={v.id} className="gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <Badge label={v.services.join(', ')} tone="gold" />
              <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                Due: {v.due}
              </Text>
            </View>
            <Text className="text-xs font-extrabold text-slate-900 dark:text-white">
              {v.name}
            </Text>
            <Text className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 p-2 rounded-xl">
              {v.task}
            </Text>
            <AppButton
              label={
                v.done
                  ? 'Completed with Photo Proof ✓'
                  : 'Upload Photo Proof & Mark Done'
              }
              onPress={() => toggleVendorMutation.mutate(v.id)}
              variant={v.done ? 'success' : 'primary'}
              size="md"
              leftIcon={
                <Camera color={v.done ? '#FFFFFF' : '#FCD34D'} size={14} />
              }
            />
          </SectionCard>
        ))}
      </ResponsiveGrid>
    </ScreenShell>
  );
}
