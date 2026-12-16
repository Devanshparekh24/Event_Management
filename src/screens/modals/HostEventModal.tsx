import { type Href, router } from 'expo-router';
import { CalendarPlus, Plus, Sparkles, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { ModalShell } from '@/components/ui/ModalShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { EVENT_TEMPLATE_OPTIONS } from '@/constants/categories';
import { useThemeControl } from '@/context/theme-context';
import {
  useActiveEvent,
  useCreateEventsMutation,
} from '@/hooks/queries/use-event-queries';
import { type HostEventInput, hostEventSchema } from '@/schemas/event.schema';
import { useAppStore } from '@/store/use-app-store';
import type { EventTypeKey } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

interface EventDraftItem {
  id: string;
  typeKey: EventTypeKey;
  title: string;
  city: string;
  dates: string;
  venue: string;
  includeStarterSubEvents: boolean;
}

function createDraft(index = 0): EventDraftItem {
  const defaultType: EventTypeKey =
    EVENT_TEMPLATE_OPTIONS[index % EVENT_TEMPLATE_OPTIONS.length]?.key ||
    'WEDDING';
  return {
    id: `draft-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    typeKey: defaultType,
    title:
      index === 0 ? 'Aarav & Meera Udaipur Destination Wedding' : '',
    city: index === 0 ? 'Udaipur, Rajasthan' : '',
    dates: index === 0 ? 'Feb 14 – Feb 17, 2027' : '',
    venue: index === 0 ? 'The Oberoi Udaivilas & Chunda Palace' : '',
    includeStarterSubEvents: true,
  };
}

export default function HostEventModal() {
  const { isDark } = useThemeControl();
  const { switchTemplate } = useActiveEvent();
  const createEventsMutation = useCreateEventsMutation();
  const showToast = useAppStore((s) => s.showToast);

  const [drafts, setDrafts] = useState<EventDraftItem[]>(() => [
    createDraft(0),
  ]);
  const [cardErrors, setCardErrors] = useState<
    Record<number, Record<string, string | undefined>>
  >({});

  const updateDraft = (index: number, patch: Partial<EventDraftItem>) => {
    setDrafts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
    setCardErrors((prev) => {
      if (!prev[index]) return prev;
      const nextCardErr = { ...prev[index] };
      Object.keys(patch).forEach((k) => {
        delete nextCardErr[k];
      });
      return { ...prev, [index]: nextCardErr };
    });
  };

  const handleAddAnother = () => {
    setDrafts((prev) => [...prev, createDraft(prev.length)]);
  };

  const handleRemoveDraft = (index: number) => {
    if (drafts.length <= 1) return;
    setDrafts((prev) => prev.filter((_, idx) => idx !== index));
    setCardErrors({});
  };

  const handleLaunchAll = async () => {
    const nextErrors: Record<number, Record<string, string | undefined>> = {};
    const validEvents: HostEventInput[] = [];
    let firstErrorMsg: string | null = null;

    drafts.forEach((draft, idx) => {
      const result = validateWithZod(hostEventSchema, {
        typeKey: draft.typeKey,
        title: draft.title,
        city: draft.city,
        dates: draft.dates,
        venue: draft.venue,
        includeStarterSubEvents: draft.includeStarterSubEvents,
      });

      if (!result.success) {
        nextErrors[idx] = result.errors;
        if (!firstErrorMsg) {
          firstErrorMsg = `Event #${idx + 1}: ${result.firstError}`;
        }
      } else {
        validEvents.push(result.data);
      }
    });

    if (firstErrorMsg) {
      setCardErrors(nextErrors);
      showToast(firstErrorMsg, 'amber');
      return;
    }

    setCardErrors({});
    const res = await createEventsMutation.mutateAsync(validEvents);
    const firstKey = res.createdKeys[0];
    if (firstKey) {
      switchTemplate(firstKey, { silent: true });
    }

    if (validEvents.length > 1) {
      showToast(
        `Created ${validEvents.length} events! Active: "${validEvents[0].title}"`,
      );
      router.replace('/(host)');
    } else {
      showToast(
        `Created "${validEvents[0].title}" — configure Sub-Events next!`,
      );
      router.replace('/host/sub-events' as Href);
    }
  };

  return (
    <ModalShell
      title="Host Events"
      subtitle="Create one or multiple events at once"
    >
      <View className="flex-row items-center justify-between px-3 py-2 rounded-xl bg-navy-50 dark:bg-navy-900/50 border border-navy-200/60 dark:border-navy-700/60">
        <View className="flex-row items-center gap-2 flex-1">
          <Sparkles color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
          <Text className="text-[11px] font-bold text-navy-900 dark:text-slate-200 flex-1">
            Add as many events as you want in one batch without replacing
            existing ones.
          </Text>
        </View>
        <Badge
          label={`${drafts.length} ${drafts.length === 1 ? 'Event' : 'Events'}`}
          tone="gold"
        />
      </View>

      {drafts.map((draft, index) => {
        const errs = cardErrors[index] || {};
        const typeLabel =
          EVENT_TEMPLATE_OPTIONS.find((o) => o.key === draft.typeKey)
            ?.shortLabel || draft.typeKey;

        return (
          <SectionCard key={draft.id} className="gap-2.5">
            <View className="flex-row items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <View className="flex-row items-center gap-2">
                <View className="w-6 h-6 rounded-lg bg-navy-900 dark:bg-amber-500 items-center justify-center">
                  <Text className="text-[10.5px] font-extrabold text-white dark:text-navy-950">
                    {index + 1}
                  </Text>
                </View>
                <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                  Event #{index + 1}
                </Text>
                <Badge label={typeLabel} tone="navy" />
              </View>

              {drafts.length > 1 ? (
                <Pressable
                  onPress={() => handleRemoveDraft(index)}
                  className="px-2 py-1 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex-row items-center gap-1"
                >
                  <Trash2
                    color={isDark ? '#FB7185' : '#E11D48'}
                    size={12}
                  />
                  <Text className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    Remove
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View className="gap-1.5">
              <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Event Category
              </Text>
              <ChipSelector
                items={EVENT_TEMPLATE_OPTIONS.map((o) => ({
                  value: o.key,
                  label: o.shortLabel,
                }))}
                selectedValue={draft.typeKey}
                onSelect={(typeKey) => updateDraft(index, { typeKey })}
                wrap
              />
            </View>

            <AppInput
              label="Main Event Name"
              required
              value={draft.title}
              onChangeText={(title) => updateDraft(index, { title })}
              placeholder="e.g., Rohan's 30th Birthday Gala"
              error={errs.title}
            />

            <View className="flex-row gap-2">
              <AppInput
                label="Host City"
                required
                value={draft.city}
                onChangeText={(city) => updateDraft(index, { city })}
                placeholder="e.g., Jaipur"
                error={errs.city}
                className="flex-1"
              />
              <AppInput
                label="Dates"
                required
                value={draft.dates}
                onChangeText={(dates) => updateDraft(index, { dates })}
                placeholder="e.g., Mar 10 – 12"
                error={errs.dates}
                className="flex-1"
              />
            </View>

            <AppInput
              label="Primary Venue"
              required
              value={draft.venue}
              onChangeText={(venue) => updateDraft(index, { venue })}
              placeholder="e.g., Rambagh Palace"
              error={errs.venue}
            />

            <Pressable
              onPress={() =>
                updateDraft(index, {
                  includeStarterSubEvents: !draft.includeStarterSubEvents,
                })
              }
              className={`px-3 py-2 rounded-xl border flex-row items-center justify-between ${
                draft.includeStarterSubEvents
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-700/50'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <View className="flex-row items-center gap-2 flex-1">
                <CalendarPlus
                  size={14}
                  color={
                    draft.includeStarterSubEvents
                      ? '#059669'
                      : isDark
                        ? '#94A3B8'
                        : '#64748B'
                  }
                />
                <Text className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  {draft.includeStarterSubEvents
                    ? 'Include Starter Sub-Events Template'
                    : 'Start with Blank Sub-Events'}
                </Text>
              </View>
              <Badge
                label={draft.includeStarterSubEvents ? 'Yes' : 'Blank'}
                tone={draft.includeStarterSubEvents ? 'emerald' : 'neutral'}
              />
            </Pressable>
          </SectionCard>
        );
      })}

      <AppButton
        label="+ Add Another Event to Batch"
        onPress={handleAddAnother}
        variant="outline"
        leftIcon={<Plus color={isDark ? '#E2E8F0' : '#1B365D'} size={15} />}
      />

      <AppButton
        label={
          drafts.length > 1
            ? `Launch All ${drafts.length} Events`
            : 'Launch Event & Add Sub-Events'
        }
        onPress={handleLaunchAll}
        loading={createEventsMutation.isPending}
        variant="primary"
        className="mt-1"
      />
    </ModalShell>
  );
}
