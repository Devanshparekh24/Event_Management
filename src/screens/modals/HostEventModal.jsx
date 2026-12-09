import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { ModalShell } from '@/components/ui/ModalShell';
import { EVENT_TEMPLATE_OPTIONS } from '@/constants/categories';
import {
  useActiveEvent,
  useUpdateEventMutation,
} from '@/hooks/queries/use-event-queries';
import { hostEventSchema } from '@/schemas/event.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export default function HostEventModal() {
  const { switchTemplate } = useActiveEvent();
  const updateEventMutation = useUpdateEventMutation();
  const showToast = useAppStore((s) => s.showToast);

  const [typeKey, setTypeKey] = useState('WEDDING');
  const [title, setTitle] = useState('Aarav & Meera Udaipur Destination Wedding');
  const [city, setCity] = useState('Udaipur, Rajasthan');
  const [dates, setDates] = useState('Feb 14 – Feb 17, 2027');
  const [venue, setVenue] = useState('The Oberoi Udaivilas & Chunda Palace');
  const [errors, setErrors] = useState({});

  const handleLaunch = async () => {
    const result = validateWithZod(hostEventSchema, {
      typeKey,
      title,
      city,
      dates,
      venue,
    });
    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    await updateEventMutation.mutateAsync(result.data);
    switchTemplate(result.data.typeKey);
    showToast(`Created "${result.data.title}" — configure Sub-Events next!`);
    router.replace('/(host)/sub-events');
  };

  return (
    <ModalShell title="Host a New Event" subtitle="Universal Event Creation">
      <View className="gap-1.5">
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Event Category
        </Text>
        <ChipSelector
          items={EVENT_TEMPLATE_OPTIONS.map((o) => ({
            value: o.key,
            label: o.shortLabel,
          }))}
          selectedValue={typeKey}
          onSelect={setTypeKey}
          wrap
        />
      </View>

      <AppInput
        label="Main Event Name"
        required
        value={title}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, title: undefined }));
          setTitle(val);
        }}
        error={errors.title}
      />
      <AppInput
        label="Host City"
        required
        value={city}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, city: undefined }));
          setCity(val);
        }}
        error={errors.city}
      />
      <AppInput
        label="Dates"
        required
        value={dates}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, dates: undefined }));
          setDates(val);
        }}
        error={errors.dates}
      />
      <AppInput
        label="Primary Venue"
        required
        value={venue}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, venue: undefined }));
          setVenue(val);
        }}
        error={errors.venue}
      />

      <AppButton
        label="Launch Event & Add Sub-Events"
        onPress={handleLaunch}
        variant="primary"
        className="mt-1"
      />
    </ModalShell>
  );
}
