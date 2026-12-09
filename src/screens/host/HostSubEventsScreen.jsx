import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import { SubEventCard } from '@/components/host/SubEventCard';
import { SubEventForm } from '@/components/host/SubEventForm';
import { ResponsiveGrid } from '@/components/ui/ResponsiveGrid';
import { ScreenShell } from '@/components/ui/ScreenShell';
import {
  useActiveEvent,
  useAddSubEventMutation,
} from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import { useAppStore } from '@/store/use-app-store';
import { formatLakhs } from '@/utils/formatters';

export default function HostSubEventsScreen() {
  const { activeTemplate, eventTemplateKey } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const addSubEventMutation = useAddSubEventMutation();
  const setCatererDate = useAppStore((s) => s.setCatererDate);
  const setCatererMeal = useAppStore((s) => s.setCatererMeal);
  const showToast = useAppStore((s) => s.showToast);

  const [showForm, setShowForm] = useState(false);

  const totalBudget = activeTemplate.subEvents.reduce(
    (sum, se) =>
      sum +
      (se.serviceBudgets || []).reduce((s, b) => s + (Number(b.amount) || 0), 0),
    0,
  );

  const handleSaveSubEvent = async (draft) => {
    const res = await addSubEventMutation.mutateAsync({
      typeKey: eventTemplateKey,
      subEvent: draft,
    });
    setCatererDate(res.created.date);
    setCatererMeal(res.created.meals[0]);
    setShowForm(false);
    showToast(`Added "${res.created.name}" & synced Caterer + RSVPs!`);
  };

  return (
    <ScreenShell
      badge={`Budget ${formatLakhs(totalBudget)}`}
      subtitle={activeTemplate.dates}
      title={activeTemplate.title}
      keyboardAvoiding
      rightSlot={
        <Pressable
          onPress={() => setShowForm((v) => !v)}
          className="bg-amber-500 px-3 py-1.5 rounded-xl"
        >
          <Text className="text-navy-950 font-extrabold text-[10px]">
            {showForm ? 'Cancel' : '+ Add Sub-Event'}
          </Text>
        </Pressable>
      }
    >
      {showForm ? <SubEventForm onSubmit={handleSaveSubEvent} /> : null}

      <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
        {activeTemplate.subEvents.map((se, idx) => {
          const attendingPax = households.reduce(
            (sum, hh) => sum + (hh.subEventRsvps[se.id] ? hh.paxCount : 0),
            0,
          );
          return (
            <SubEventCard
              key={se.id}
              subEvent={se}
              index={idx}
              venueFallback={activeTemplate.venue}
              attendingPax={attendingPax}
            />
          );
        })}
      </ResponsiveGrid>
    </ScreenShell>
  );
}
