import { Share2, Utensils } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import {
  AppButton,
  ChipSelector,
  HeroBannerCard,
  ScreenShell,
  SectionCard,
  StatStrip,
} from '@/components/common';
import { MEAL_OPTIONS } from '@/constants/categories';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useAppStore } from '@/store/use-app-store';
import { computeCateringCounts } from '@/utils/catering';

export default function HostCatererScreen() {
  const { activeTemplate } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();

  const catererDate = useAppStore((s) => s.catererDate);
  const setCatererDate = useAppStore((s) => s.setCatererDate);
  const catererMeal = useAppStore((s) => s.catererMeal);
  const setCatererMeal = useAppStore((s) => s.setCatererMeal);
  const catererBuffer10 = useAppStore((s) => s.catererBuffer10);
  const toggleCatererBuffer10 = useAppStore((s) => s.toggleCatererBuffer10);
  const showToast = useAppStore((s) => s.showToast);

  const uniqueDates = [...new Set(activeTemplate.subEvents.map((s) => s.date))];
  const activeDate = catererDate || uniqueDates[0] || '';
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
      badge="Live Plates"
      subtitle={activeTemplate.title}
      title="Caterer Plate Calculator"
    >
      <SectionCard className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
            Select Date & Meal
          </Text>
          <Pressable
            onPress={toggleCatererBuffer10}
            className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-700/50"
          >
            <Text className="text-[10px] font-bold text-amber-900 dark:text-amber-300">
              {catererBuffer10 ? '✓ +10% Buffer' : '+10% Buffer Off'}
            </Text>
          </Pressable>
        </View>

        <ChipSelector
          items={uniqueDates}
          selectedValue={activeDate}
          onSelect={setCatererDate}
        />

        <ChipSelector
          items={MEAL_OPTIONS}
          selectedValue={activeMeal}
          onSelect={setCatererMeal}
          accentTone="amber"
        />
      </SectionCard>

      <HeroBannerCard
        badge={`${activeDate} • ${activeMeal}`}
        icon={
          <View className="w-9 h-9 rounded-2xl bg-amber-500/20 items-center justify-center">
            <Utensils color="#FBBF24" size={18} />
          </View>
        }
      >
        <View className="flex-row items-baseline gap-2">
          <Text className="text-3xl font-extrabold text-white">
            {counts.grandTotal}
          </Text>
          <Text className="text-xs text-slate-300 font-semibold">
            Total Plates Recommended
          </Text>
        </View>
        <StatStrip
          variant="glass"
          className="pt-2 border-t border-white/15"
          items={[
            { label: 'Residing', value: counts.residingCount, tone: 'light' },
            {
              label: 'Local Visiting',
              value: counts.visitingCount,
              tone: 'amber',
            },
            {
              label: 'Safety Buffer',
              value: `+${counts.bufferPlates}`,
              tone: 'emerald',
            },
          ]}
        />
      </HeroBannerCard>

      <SectionCard className="gap-2.5">
        <Text className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-slate-200">
          Kitchen Prep Breakdown (Base {counts.baseTotal} Pax)
        </Text>
        <StatStrip
          variant="muted"
          items={[
            {
              label: 'Regular Veg',
              value: counts.vegCount,
              surface: 'emerald',
              valueClassName: 'text-emerald-800 dark:text-emerald-300',
            },
            {
              label: 'Jain Special',
              value: counts.jainCount,
              surface: 'amber',
              valueClassName: 'text-amber-800 dark:text-amber-300',
            },
            {
              label: 'Non-Veg',
              value: counts.nonVegCount,
              surface: 'rose',
              valueClassName: 'text-rose-800 dark:text-rose-300',
            },
          ]}
        />
        <AppButton
          label="Push Live Count to Caterer"
          onPress={() =>
            showToast('Live plate count synced to Marwar Royal Kitchens Portal')
          }
          leftIcon={<Share2 color="#FBBF24" size={14} />}
          size="md"
        />
      </SectionCard>
    </ScreenShell>
  );
}
