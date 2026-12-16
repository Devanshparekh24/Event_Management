import { Pressable, Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { ScreenShell } from '@/components/ui/ScreenShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import {
  useActiveHousehold,
  useToggleRsvpMutation,
  useToggleStayMutation,
} from '@/hooks/queries/use-guest-queries';

export default function GuestRsvpScreen() {
  const { activeTemplate } = useActiveEvent();
  const { activeHousehold } = useActiveHousehold();
  const toggleStayMutation = useToggleStayMutation();
  const toggleRsvpMutation = useToggleRsvpMutation();

  return (
    <ScreenShell
      showBack
      badge="RSVP & Stay"
      subtitle={activeHousehold.groupName}
      title="Confirm Attendance"
    >
      <SectionCard className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
            Accommodation Mode
          </Text>
          <Text className="text-[10px] text-slate-500 dark:text-slate-400">
            Syncs live to Room Matrix & Caterer
          </Text>
        </View>
        <AppButton
          label={activeHousehold.stayType}
          onPress={() => toggleStayMutation.mutate(activeHousehold.id)}
          variant={
            activeHousehold.stayType === 'RESIDING' ? 'primary' : 'success'
          }
          size="md"
          fullWidth={false}
        />
      </SectionCard>

      <SectionCard className="gap-2.5">
        <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
          Function-Wise Attendance ({activeHousehold.paxCount} Pax)
        </Text>
        {activeTemplate.subEvents.map((se) => {
          const attending = Boolean(activeHousehold.subEventRsvps[se.id]);
          return (
            <View
              key={se.id}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex-row items-center justify-between gap-2"
            >
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-900 dark:text-white">
                  {se.name}
                </Text>
                <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                  {se.date} • {se.time} • Meals: {se.meals.join(', ')}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  toggleRsvpMutation.mutate({
                    hhId: activeHousehold.id,
                    seId: se.id,
                  })
                }
                className={`px-3 py-1.5 rounded-xl ${
                  attending
                    ? 'bg-emerald-600'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <Text
                  className={`text-xs font-extrabold ${
                    attending
                      ? 'text-white'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {attending ? 'Attending ✓' : 'Declined'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </SectionCard>
    </ScreenShell>
  );
}
