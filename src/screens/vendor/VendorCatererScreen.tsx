import { Text } from 'react-native';

import {
  HeroBannerCard,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useAppStore } from '@/store/use-app-store';
import { computeCateringCounts } from '@/utils/catering';

export default function VendorCatererScreen() {
  const { activeTemplate } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const catererDate = useAppStore((s) => s.catererDate);
  const catererMeal = useAppStore((s) => s.catererMeal);
  const catererBuffer10 = useAppStore((s) => s.catererBuffer10);

  const activeDate = catererDate || activeTemplate.subEvents[0]?.date || '';
  const activeMeal =
    catererMeal || activeTemplate.subEvents[0]?.meals[0] || '';

  const counts = computeCateringCounts(
    activeTemplate,
    households,
    activeDate,
    activeMeal,
    catererBuffer10,
  );

  return (
    <ScreenShell
      showBack
      badge="Caterer Portal"
      subtitle="Auto-synced from Host RSVPs"
      title="Marwar Royal Kitchens"
    >
      <HeroBannerCard
        badge={`${activeDate} • ${activeMeal}`}
        subtitle={`${counts.residingCount} Residing + ${counts.visitingCount} Visiting + ${counts.bufferPlates} Buffer`}
      >
        <Text className="text-3xl font-extrabold text-white">
          {counts.grandTotal} Plates
        </Text>
      </HeroBannerCard>

      <SectionCard className="gap-2">
        <Text className="text-xs font-bold text-navy-900 dark:text-white">
          Dietary Split (Base {counts.baseTotal} Pax)
        </Text>
        <Text className="text-xs text-slate-700 dark:text-slate-300">
          Regular Veg: {counts.vegCount} • Jain Special: {counts.jainCount} •
          Non-Veg: {counts.nonVegCount}
        </Text>
      </SectionCard>
    </ScreenShell>
  );
}
