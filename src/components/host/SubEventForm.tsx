import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { SectionCard } from '@/components/ui/SectionCard';
import { MEAL_OPTIONS } from '@/constants/categories';
import { type SubEventInput, subEventSchema } from '@/schemas/event.schema';
import { useAppStore } from '@/store/use-app-store';
import type { MealOption, SubEvent } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

export interface SubEventFormProps {
  initialValues?: SubEvent | null;
  venueFallback?: string;
  submitLabel?: string;
  onSubmit: (data: SubEventInput) => void | Promise<void>;
  onCancel?: () => void;
  embedded?: boolean;
  loading?: boolean;
}

export function SubEventForm({
  initialValues = null,
  venueFallback = '',
  submitLabel,
  onSubmit,
  onCancel,
  embedded = false,
  loading = false,
}: SubEventFormProps) {
  const showToast = useAppStore((s) => s.showToast);
  const isEditing = Boolean(initialValues);
  const [title, setTitle] = useState(
    initialValues?.name ?? 'Royal Sufi Sundowner & After-Party',
  );
  const [date, setDate] = useState(initialValues?.date ?? '28 Jan');
  const [time, setTime] = useState(initialValues?.time ?? '04:30 PM');
  const [venueArea, setVenueArea] = useState(
    initialValues?.venueArea ?? (venueFallback || 'Darbar Courtyard Lawn'),
  );
  const [dress, setDress] = useState(
    initialValues?.dress ?? 'Royal Pastel & Bandhgala',
  );
  const [expectedPax, setExpectedPax] = useState(
    initialValues?.expectedPax !== undefined &&
      initialValues?.expectedPax !== null
      ? String(initialValues.expectedPax)
      : '',
  );
  const [selectedMeals, setSelectedMeals] = useState<MealOption[]>(
    initialValues?.meals?.length ? initialValues.meals : ['Lunch', 'Dinner'],
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const toggleMeal = (meal: MealOption) => {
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
      expectedPax,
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

  const formBody = (
    <View className="gap-3">
      {!embedded ? (
        <Text className="text-sm font-extrabold text-navy-900 dark:text-white">
          {isEditing ? 'Edit Sub-Event Blueprint' : 'Add Sub-Event Blueprint'}
        </Text>
      ) : null}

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
      <View className="flex-row gap-2">
        <AppInput
          label="Dress Code"
          value={dress}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, dress: undefined }));
            setDress(val);
          }}
          placeholder="Dress Code"
          error={errors.dress}
          className="flex-1"
        />
        <AppInput
          label="Expected Pax"
          value={expectedPax}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, expectedPax: undefined }));
            setExpectedPax(val.replace(/[^\d]/g, ''));
          }}
          placeholder="Auto (RSVP)"
          keyboardType="number-pad"
          error={errors.expectedPax}
          className="w-28"
        />
      </View>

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

      <View className="flex-row gap-2 pt-1">
        {onCancel ? (
          <AppButton
            label="Cancel"
            onPress={onCancel}
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={loading}
            className="flex-1"
          />
        ) : null}
        <AppButton
          label={
            submitLabel ||
            (isEditing ? 'Save Changes' : 'Save Sub-Event & Sync')
          }
          onPress={handleSave}
          variant="primary"
          size="md"
          fullWidth={!onCancel}
          loading={loading}
          className={onCancel ? 'flex-1' : ''}
        />
      </View>
    </View>
  );

  if (embedded) {
    return formBody;
  }

  return (
    <SectionCard className="border-2 border-amber-400">{formBody}</SectionCard>
  );
}
