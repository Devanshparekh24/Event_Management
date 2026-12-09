import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { SectionCard } from '@/components/ui/SectionCard';
import { MEAL_OPTIONS } from '@/constants/categories';
import { subEventSchema } from '@/schemas/event.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export function SubEventForm({ onSubmit }) {
  const showToast = useAppStore((s) => s.showToast);
  const [title, setTitle] = useState('Royal Sufi Sundowner & After-Party');
  const [date, setDate] = useState('28 Jan');
  const [time, setTime] = useState('04:30 PM');
  const [venueArea, setVenueArea] = useState('Darbar Courtyard Lawn');
  const [dress, setDress] = useState('Royal Pastel & Bandhgala');
  const [selectedMeals, setSelectedMeals] = useState(['Lunch', 'Dinner']);
  const [errors, setErrors] = useState({});

  const toggleMeal = (meal) => {
    setErrors((e) => ({ ...e, meals: undefined }));
    setSelectedMeals((prev) =>
      prev.includes(meal) ? prev.filter((m) => m !== meal) : [...prev, meal],
    );
  };

  const handleSave = () => {
    const result = validateWithZod(subEventSchema, {
      name: title,
      date,
      time,
      venueArea,
      dress,
      meals: selectedMeals,
    });

    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    onSubmit(result.data);
  };

  return (
    <SectionCard className="border-2 border-amber-400 gap-2.5">
      <Text className="text-sm font-extrabold text-navy-900 dark:text-white">
        Add Sub-Event Blueprint
      </Text>
      <AppInput
        label="Sub-Event Name"
        required
        value={title}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, name: undefined }));
          setTitle(val);
        }}
        placeholder="Sub-Event Name"
        error={errors.name}
      />
      <View className="flex-row gap-2">
        <AppInput
          label="Date"
          value={date}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, date: undefined }));
            setDate(val);
          }}
          placeholder="28 Jan"
          error={errors.date}
          className="flex-1"
        />
        <AppInput
          label="Time"
          value={time}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, time: undefined }));
            setTime(val);
          }}
          placeholder="04:30 PM"
          error={errors.time}
          className="flex-1"
        />
      </View>
      <AppInput
        label="Venue Area"
        value={venueArea}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, venueArea: undefined }));
          setVenueArea(val);
        }}
        placeholder="Venue Area"
        error={errors.venueArea}
      />
      <AppInput
        label="Dress Code"
        value={dress}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, dress: undefined }));
          setDress(val);
        }}
        placeholder="Dress Code"
        error={errors.dress}
      />

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Meal Sessions
        </Text>
        <ChipSelector
          items={MEAL_OPTIONS}
          selectedValue={selectedMeals}
          onSelect={toggleMeal}
          accentTone="amber"
          wrap
        />
        {errors.meals ? (
          <Text className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
            {errors.meals}
          </Text>
        ) : null}
      </View>

      <AppButton label="Save Sub-Event & Sync" onPress={handleSave} variant="primary" />
    </SectionCard>
  );
}
