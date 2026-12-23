import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { FormActionFooter } from '@/components/common/FormActionFooter';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import { type SubEventInput, subEventSchema } from '@/schemas/event.schema';
import { useAppStore } from '@/store/use-app-store';
import type { SubEvent } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

type DateFieldKey = 'eventDate' | 'fromDate' | 'toDate';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoOrToday(raw: string): Date {
  const match = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const dt = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
    );
    if (!Number.isNaN(dt.getTime())) return dt;
  }
  return new Date();
}

function formatIsoDate(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface SubEventFormProps {
  initialValues?: SubEvent | null;
  eventId?: number;
  venueFallback?: string;
  cityFallback?: string;
  submitLabel?: string;
  onSubmit: (data: SubEventInput) => void | Promise<void>;
  onCancel?: () => void;
  embedded?: boolean;
  loading?: boolean;
}

export function SubEventForm({
  initialValues = null,
  eventId,
  venueFallback = '',
  cityFallback = '',
  submitLabel,
  onSubmit,
  onCancel,
  embedded = false,
  loading = false,
}: SubEventFormProps) {
  const { isDark } = useThemeControl();
  const showToast = useAppStore((s) => s.showToast);
  const currentUserCity = useAppStore((s) => s.currentUser.city);
  const isEditing = Boolean(initialValues);
  const defaultDate = initialValues?.date || getTodayIsoDate();

  const [venuePlace, setVenuePlace] = useState(
    initialValues?.venueArea || initialValues?.name || venueFallback,
  );
  const [city, setCity] = useState(
    initialValues?.city || cityFallback || currentUserCity || '',
  );
  const [eventDate, setEventDate] = useState(defaultDate);
  const [fromDate, setFromDate] = useState(
    initialValues?.fromDate || defaultDate,
  );
  const [toDate, setToDate] = useState(initialValues?.toDate || defaultDate);
  const [activePicker, setActivePicker] = useState<DateFieldKey | null>(null);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const resolvedEventId =
    eventId ??
    (initialValues?.eventId ? Number(initialValues.eventId) || undefined : undefined);

  const handleEventDateChange = (nextDate: string) => {
    setErrors((e) => ({ ...e, eventDate: undefined }));
    setEventDate((prev) => {
      if (fromDate === prev) setFromDate(nextDate);
      if (toDate === prev) setToDate(nextDate);
      return nextDate;
    });
  };

  const handlePickerChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    const target = activePicker;
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }
    if (event.type === 'set' && selectedDate && target) {
      const formatted = formatIsoDate(selectedDate);
      if (target === 'eventDate') {
        handleEventDateChange(formatted);
      } else if (target === 'fromDate') {
        setErrors((e) => ({ ...e, fromDate: undefined }));
        setFromDate(formatted);
      } else {
        setErrors((e) => ({ ...e, toDate: undefined }));
        setToDate(formatted);
      }
    }
  };

  const handleSave = () => {
    const result = validateWithZod(subEventSchema, {
      eventId: resolvedEventId,
      venuePlace,
      city,
      eventDate,
      fromDate,
      toDate,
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
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-sm font-extrabold text-navy-900 dark:text-white">
            {isEditing ? 'Edit Sub-Event Details' : 'Add Sub-Event Details'}
          </Text>
          {resolvedEventId ? (
            <Badge label={`Event #${resolvedEventId}`} tone="navy" />
          ) : null}
        </View>
      ) : resolvedEventId ? (
        <View className="flex-row items-center justify-between">
          <Text className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            Target Event Reference
          </Text>
          <Badge label={`EVENT_ID #${resolvedEventId}`} tone="navy" />
        </View>
      ) : null}

      <AppInput
        label="Venue Place"
        required
        value={venuePlace}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, venuePlace: undefined }));
          setVenuePlace(val);
        }}
        placeholder="e.g., Darbar Courtyard Lawn"
        error={errors.venuePlace}
      />

      <AppInput
        label="City"
        required
        value={city}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, city: undefined }));
          setCity(val);
        }}
        placeholder="e.g., Jaipur"
        error={errors.city}
      />

      <AppInput
        label="Event Date"
        required
        value={eventDate}
        onChangeText={handleEventDateChange}
        placeholder="2026-12-23"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        rightIcon={
          Platform.OS !== 'web' ? (
            <Pressable
              onPress={() =>
                setActivePicker((prev) =>
                  prev === 'eventDate' ? null : 'eventDate',
                )
              }
              hitSlop={8}
            >
              <Calendar color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
            </Pressable>
          ) : undefined
        }
        error={errors.eventDate}
      />

      <View className="flex-row gap-2">
        <AppInput
          label="From Date"
          required
          value={fromDate}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, fromDate: undefined }));
            setFromDate(val);
          }}
          placeholder="2026-12-23"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          rightIcon={
            Platform.OS !== 'web' ? (
              <Pressable
                onPress={() =>
                  setActivePicker((prev) =>
                    prev === 'fromDate' ? null : 'fromDate',
                  )
                }
                hitSlop={8}
              >
                <Calendar color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
              </Pressable>
            ) : undefined
          }
          error={errors.fromDate}
          className="flex-1"
        />
        <AppInput
          label="To Date"
          required
          value={toDate}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, toDate: undefined }));
            setToDate(val);
          }}
          placeholder="2026-12-23"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          rightIcon={
            Platform.OS !== 'web' ? (
              <Pressable
                onPress={() =>
                  setActivePicker((prev) =>
                    prev === 'toDate' ? null : 'toDate',
                  )
                }
                hitSlop={8}
              >
                <Calendar color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
              </Pressable>
            ) : undefined
          }
          error={errors.toDate}
          className="flex-1"
        />
      </View>

      {activePicker && Platform.OS !== 'web' ? (
        <DateTimePicker
          value={parseIsoOrToday(
            activePicker === 'eventDate'
              ? eventDate
              : activePicker === 'fromDate'
                ? fromDate
                : toDate,
          )}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handlePickerChange}
        />
      ) : null}

      <FormActionFooter
        submitLabel={
          submitLabel ||
          (isEditing ? 'Save Changes' : 'Save Sub-Event & Sync')
        }
        onSubmit={handleSave}
        onCancel={onCancel}
        loading={loading}
      />
    </View>
  );

  if (embedded) {
    return formBody;
  }

  return (
    <SectionCard className="border-2 border-amber-400">{formBody}</SectionCard>
  );
}
