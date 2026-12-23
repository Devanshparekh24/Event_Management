import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { type Href, router } from 'expo-router';
import {
  Calendar,
  CalendarPlus,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { ModalShell } from '@/components/ui/ModalShell';
import { SectionCard } from '@/components/ui/SectionCard';
import { useThemeControl } from '@/context/theme-context';
import {
  useActiveEvent,
  useCreateEventsMutation,
  useEventTypesQuery,
  useSubEventsQuery,
} from '@/hooks/queries/use-event-queries';
import { type HostEventInput, hostEventSchema } from '@/schemas/event.schema';
import { EVENT_MASTER_ROUTE } from '@/screens/auth/auth-shared';
import { getApiErrorMessage, handleError } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type { EventTypeKey, SubEventCatalogItem } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

type SubEventDateField = 'eventDate' | 'fromDate' | 'toDate';

interface DraftSubEventItem {
  id: string;
  sourceSubEventId?: string;
  name: string;
  venueArea: string;
  city: string;
  eventDate: string;
  fromDate: string;
  toDate: string;
}

interface EventDraftItem {
  id: string;
  typeKey?: EventTypeKey;
  eventTypeId?: number;
  title: string;
  subEvents: DraftSubEventItem[] | null;
  customSubEventInput: string;
}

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

function createSubEventFromCatalog(
  item: SubEventCatalogItem,
  defaultCity = '',
): DraftSubEventItem {
  const today = getTodayIsoDate();
  return {
    id: `se-${item.subEventId}-${Date.now()}`,
    sourceSubEventId: item.subEventId,
    name: item.name,
    venueArea: item.venueArea,
    city: item.city || defaultCity,
    eventDate: item.eventDate || today,
    fromDate: item.fromDate || item.eventDate || today,
    toDate: item.toDate || item.eventDate || today,
  };
}

function createBlankSubEvent(defaultCity = ''): DraftSubEventItem {
  const today = getTodayIsoDate();
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: '',
    venueArea: '',
    city: defaultCity,
    eventDate: today,
    fromDate: today,
    toDate: today,
  };
}

function createDraft(index = 0): EventDraftItem {
  return {
    id: `draft-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    subEvents: null,
    customSubEventInput: '',
  };
}

export default function HostEventModal() {
  const { isDark } = useThemeControl();
  const { switchTemplate } = useActiveEvent();
  const {
    data: backendEventTypes = [],
    isLoading: eventTypesLoading,
    isError: eventTypesError,
    error: eventTypesErrorObj,
    refetch: refetchEventTypes,
  } = useEventTypesQuery();
  const {
    data: backendSubEvents = [],
    isLoading: subEventsLoading,
    isError: subEventsError,
    error: subEventsErrorObj,
    refetch: refetchSubEvents,
  } = useSubEventsQuery();

  const createEventsMutation = useCreateEventsMutation();
  const currentUser = useAppStore((s) => s.currentUser);
  const setActiveEventContext = useAppStore((s) => s.setActiveEventContext);
  const showToast = useAppStore((s) => s.showToast);

  const [drafts, setDrafts] = useState<EventDraftItem[]>(() => [
    createDraft(0),
  ]);
  const [cardErrors, setCardErrors] = useState<
    Record<number, Record<string, string | undefined>>
  >({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [activePicker, setActivePicker] = useState<{
    draftIndex: number;
    subEventId: string;
    field: SubEventDateField;
  } | null>(null);

  const defaultCity = currentUser.city?.trim() || '';

  // Deduplicate fetched /sub-events by name for quick selection chips
  const subEventCatalog: SubEventCatalogItem[] = [];
  const seenNames = new Set<string>();
  backendSubEvents.forEach((se) => {
    const key = se.name.trim().toLowerCase();
    if (!key || seenNames.has(key)) return;
    seenNames.add(key);
    subEventCatalog.push(se);
  });

  const resolveDraft = (draft: EventDraftItem, idx: number) => {
    const matchedType =
      (draft.eventTypeId
        ? backendEventTypes.find((t) => t.eventTypeId === draft.eventTypeId)
        : undefined) ??
      backendEventTypes[idx % Math.max(backendEventTypes.length, 1)] ??
      backendEventTypes[0];

    const subEvents = draft.subEvents ?? [createBlankSubEvent(defaultCity)];

    return {
      eventTypeId: draft.eventTypeId ?? matchedType?.eventTypeId,
      typeKey: draft.typeKey ?? matchedType?.typeKey,
      typeLabel: matchedType?.eventTypeName || 'Select Category',
      subEvents,
    };
  };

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

  const updateSubEventField = (
    draftIndex: number,
    subEventId: string,
    patch: Partial<DraftSubEventItem>,
  ) => {
    setDrafts((prev) =>
      prev.map((item, idx) => {
        if (idx !== draftIndex) return item;
        const base = resolveDraft(item, idx).subEvents;
        return {
          ...item,
          subEvents: base.map((se) => {
            if (se.id !== subEventId) return se;
            const next = { ...se, ...patch };
            if (patch.eventDate !== undefined) {
              if (se.fromDate === se.eventDate) next.fromDate = patch.eventDate;
              if (se.toDate === se.eventDate) next.toDate = patch.eventDate;
            }
            return next;
          }),
        };
      }),
    );
    setCardErrors((prev) => {
      if (!prev[draftIndex]) return prev;
      const nextErrs = { ...prev[draftIndex] };
      Object.keys(nextErrs).forEach((key) => {
        if (key.startsWith('subEvents')) {
          delete nextErrs[key];
        }
      });
      return { ...prev, [draftIndex]: nextErrs };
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

  const toggleCatalogSubEvent = (
    draftIndex: number,
    catalogItem: SubEventCatalogItem,
  ) => {
    setDrafts((prev) =>
      prev.map((item, idx) => {
        if (idx !== draftIndex) return item;
        const base = resolveDraft(item, idx).subEvents;
        const existing = base.find(
          (se) =>
            se.sourceSubEventId === catalogItem.subEventId ||
            se.name.trim().toLowerCase() ===
              catalogItem.name.trim().toLowerCase(),
        );
        if (existing) {
          const remaining = base.filter((se) => se.id !== existing.id);
          return {
            ...item,
            subEvents:
              remaining.length > 0
                ? remaining
                : [createBlankSubEvent(defaultCity)],
          };
        }
        // Replace an untouched empty blank row if it's the only one
        const cleaned =
          base.length === 1 && !base[0].name.trim() && !base[0].venueArea.trim()
            ? []
            : base;
        return {
          ...item,
          subEvents: [
            ...cleaned,
            createSubEventFromCatalog(catalogItem, defaultCity),
          ],
        };
      }),
    );
  };

  const removeSubEventCard = (draftIndex: number, subEventId: string) => {
    setDrafts((prev) =>
      prev.map((item, idx) => {
        if (idx !== draftIndex) return item;
        const base = resolveDraft(item, idx).subEvents;
        if (base.length <= 1) return item;
        return {
          ...item,
          subEvents: base.filter((se) => se.id !== subEventId),
        };
      }),
    );
  };

  const addCustomSubEventToDraft = (draftIndex: number) => {
    setDrafts((prev) =>
      prev.map((item, idx) => {
        if (idx !== draftIndex) return item;
        const base = resolveDraft(item, idx).subEvents;
        const name = item.customSubEventInput.trim();
        const first = base[0];
        const today = getTodayIsoDate();
        const nextItem: DraftSubEventItem = {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name,
          venueArea: name || first?.venueArea || '',
          city: first?.city || defaultCity,
          eventDate: first?.eventDate || today,
          fromDate: first?.fromDate || today,
          toDate: first?.toDate || today,
        };
        const cleaned =
          name &&
          base.length === 1 &&
          !base[0].name.trim() &&
          !base[0].venueArea.trim()
            ? []
            : base;
        return {
          ...item,
          customSubEventInput: '',
          subEvents: [...cleaned, nextItem],
        };
      }),
    );
  };

  const handleDatePickerChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    const target = activePicker;
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }
    if (event.type === 'set' && selectedDate && target) {
      const formatted = formatIsoDate(selectedDate);
      updateSubEventField(target.draftIndex, target.subEventId, {
        [target.field]: formatted,
      });
    }
  };

  const handleLaunchAll = async () => {
    const nextErrors: Record<number, Record<string, string | undefined>> = {};
    const validEvents: HostEventInput[] = [];
    let firstErrorMsg: string | null = null;

    drafts.forEach((draft, idx) => {
      const resolved = resolveDraft(draft, idx);

      const subEventsPayload = resolved.subEvents.map((se) => ({
        name: se.name,
        venueArea: se.venueArea,
        city: se.city,
        eventDate: se.eventDate,
        fromDate: se.fromDate,
        toDate: se.toDate,
      }));

      const result = validateWithZod(hostEventSchema, {
        typeKey: resolved.typeKey,
        eventTypeId: resolved.eventTypeId,
        title: draft.title,
        city: resolved.subEvents[0]?.city || defaultCity,
        dates: resolved.subEvents[0]?.eventDate || getTodayIsoDate(),
        venue: resolved.subEvents[0]?.venueArea || '',
        includeStarterSubEvents: true,
        subEvents: subEventsPayload,
      });

      if (!result.success) {
        const mappedErrors: Record<string, string | undefined> = {
          ...result.errors,
        };
        Object.entries(result.errors).forEach(([path, msg]) => {
          const match = path.match(/^subEvents\.(\d+)\.(.+)$/);
          if (match) {
            const subIdx = Number(match[1]);
            const fieldName = match[2];
            const subRow = resolved.subEvents[subIdx];
            if (subRow) {
              mappedErrors[`${subRow.id}.${fieldName}`] = msg;
            }
          }
        });
        nextErrors[idx] = mappedErrors;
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
    setApiError(null);
    try {
      const res = await createEventsMutation.mutateAsync(validEvents);
      const firstKey = res.createdKeys[0];
      if (firstKey) {
        const fullRights = {
          isView: true,
          isAdd: true,
          isEdit: true,
          isDelete: true,
          isSpecial: true,
        };
        setActiveEventContext({
          eventTemplateKey: firstKey,
          eventId: firstKey,
          role: 'HOST',
          rights: {
            EVENT_MASTER: { ...fullRights, screenCode: 'EVENT_MASTER' },
            HOST_DASHBOARD: { ...fullRights, screenCode: 'HOST_DASHBOARD' },
            SUB_EVENTS: { ...fullRights, screenCode: 'SUB_EVENTS' },
            GUESTS: { ...fullRights, screenCode: 'GUESTS' },
            OPERATIONS: { ...fullRights, screenCode: 'OPERATIONS' },
            CATERER: { ...fullRights, screenCode: 'CATERER' },
            VENDORS: { ...fullRights, screenCode: 'VENDORS' },
          },
        });
        switchTemplate(firstKey, { silent: true });
      }

      if (validEvents.length > 1) {
        showToast(
          `Created ${validEvents.length} events! Active: "${validEvents[0].title}"`,
        );
        router.replace(EVENT_MASTER_ROUTE);
      } else {
        showToast(
          `Created "${validEvents[0].title}" with ${validEvents[0].subEvents.length} sub-event(s)!`,
        );
        router.replace('/host/sub-events' as Href);
      }
    } catch (err) {
      handleError(err, { context: 'CreateEvent', setError: setApiError });
    }
  };

  return (
    <ModalShell
      title="Create Event & Details"
      subtitle="Loaded live from /event-types & /sub-events"
    >
      <View className="flex-row items-center justify-between px-3 py-2 rounded-xl bg-navy-50 dark:bg-navy-900/50 border border-navy-200/60 dark:border-navy-700/60">
        <View className="flex-row items-center gap-2 flex-1">
          <Sparkles color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
          <Text className="text-[11px] font-bold text-navy-900 dark:text-slate-200 flex-1">
            Pick an Event Category, name your event, and select or add
            sub-event details.
          </Text>
        </View>
        <Badge
          label={`${drafts.length} ${drafts.length === 1 ? 'Event' : 'Events'}`}
          tone="gold"
        />
      </View>

      {drafts.map((draft, index) => {
        const errs = cardErrors[index] || {};
        const resolved = resolveDraft(draft, index);
        const typeOptions = backendEventTypes.map((t) => ({
          value: String(t.eventTypeId),
          label: t.eventTypeName,
          typeKey: t.typeKey,
          eventTypeId: t.eventTypeId,
        }));
        const selectedTypeValue = resolved.eventTypeId
          ? String(resolved.eventTypeId)
          : '';

        return (
          <SectionCard key={draft.id} className="gap-3">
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
                <Badge label={resolved.typeLabel} tone="navy" />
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

            {/* Step 1: EVE_EVENT_MASTER (EVENT_TYPE_ID from GET /api/event-types + EVENT_NAME) */}
            <View className="gap-1.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Event Category
                </Text>
                <Pressable
                  onPress={() => void refetchEventTypes()}
                  className="flex-row items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800"
                >
                  <RefreshCw color="#64748B" size={10} />
                  <Text className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    Refresh
                  </Text>
                </Pressable>
              </View>

              {eventTypesLoading ? (
                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                  Loading event categories from /api/event-types...
                </Text>
              ) : eventTypesError ? (
                <Text className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                  {getApiErrorMessage(
                    eventTypesErrorObj,
                    'Could not load /api/event-types',
                  )}
                </Text>
              ) : typeOptions.length === 0 ? (
                <Text className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  No active event categories returned by /api/event-types.
                </Text>
              ) : (
                <ChipSelector
                  items={typeOptions.map((o) => ({
                    value: o.value,
                    label: o.label,
                  }))}
                  selectedValue={selectedTypeValue}
                  onSelect={(val) => {
                    const chosen = typeOptions.find((o) => o.value === val);
                    if (!chosen) return;
                    updateDraft(index, {
                      typeKey: chosen.typeKey,
                      eventTypeId: chosen.eventTypeId,
                    });
                  }}
                  wrap
                />
              )}
              {errs.eventTypeId ? (
                <Text className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                  {errs.eventTypeId}
                </Text>
              ) : null}
            </View>

            <AppInput
              label="Event Name"
              required
              value={draft.title}
              onChangeText={(title) => updateDraft(index, { title })}
              placeholder="e.g., Sharma Royal Wedding"
              error={errs.title}
            />

            {/* Step 2: EVE_SUB_EVENT_DETAIL (fetched from GET /api/sub-events + custom entry) */}
            <View className="gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70">
              <View className="flex-row items-center justify-between gap-2">
                <View className="flex-row items-center gap-1.5">
                  <CalendarPlus
                    size={14}
                    color={isDark ? '#FBBF24' : '#1B365D'}
                  />
                  <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                    Sub-Event Details ({resolved.subEvents.length})
                  </Text>
                </View>
                <Pressable
                  onPress={() => void refetchSubEvents()}
                  className="flex-row items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <RefreshCw color="#64748B" size={10} />
                  <Text className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    Sync
                  </Text>
                </Pressable>
              </View>

              {subEventsLoading ? (
                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                  Loading sub-events from /api/sub-events...
                </Text>
              ) : subEventsError ? (
                <Text className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  {getApiErrorMessage(
                    subEventsErrorObj,
                    'Could not load /api/sub-events — add sub-events manually below.',
                  )}
                </Text>
              ) : subEventCatalog.length > 0 ? (
                <View className="gap-1.5">
                  <Text className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    From /api/sub-events (tap to include):
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {subEventCatalog.map((item) => {
                      const isSelected = resolved.subEvents.some(
                        (se) =>
                          se.sourceSubEventId === item.subEventId ||
                          se.name.trim().toLowerCase() ===
                            item.name.trim().toLowerCase(),
                      );
                      return (
                        <Pressable
                          key={item.subEventId}
                          onPress={() => toggleCatalogSubEvent(index, item)}
                          className={`px-2.5 py-1.5 rounded-full border ${
                            isSelected
                              ? 'bg-navy-900 dark:bg-amber-500 border-navy-900 dark:border-amber-500'
                              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          <Text
                            className={`text-[11px] font-bold ${
                              isSelected
                                ? 'text-white dark:text-navy-950'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {item.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              <View className="flex-row items-end gap-2">
                <AppInput
                  label="Add Sub-Event"
                  value={draft.customSubEventInput}
                  onChangeText={(customSubEventInput) =>
                    updateDraft(index, { customSubEventInput })
                  }
                  placeholder="e.g., Mehendi, Haldi"
                  className="flex-1"
                />
                <AppButton
                  label="Add"
                  size="sm"
                  variant="outline"
                  onPress={() => addCustomSubEventToDraft(index)}
                />
              </View>

              {errs.subEvents ? (
                <Text className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                  {errs.subEvents}
                </Text>
              ) : null}

              {resolved.subEvents.map((se, seIdx) => (
                <View
                  key={se.id}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 gap-2.5"
                >
                  <View className="flex-row items-center justify-between gap-2 pb-1 border-b border-slate-100 dark:border-slate-800">
                    <Text className="text-[11px] font-extrabold text-navy-900 dark:text-amber-300">
                      #{seIdx + 1} · {se.venueArea || se.name || 'Sub-Event'}
                    </Text>
                    {resolved.subEvents.length > 1 ? (
                      <Pressable
                        onPress={() => removeSubEventCard(index, se.id)}
                        className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-500/15"
                      >
                        <Text className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          Remove
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>

                  <View className="flex-row gap-2">
                    <AppInput
                      label="Venue Place"
                      required
                      value={se.venueArea}
                      onChangeText={(venueArea) =>
                        updateSubEventField(index, se.id, { venueArea })
                      }
                      placeholder="e.g., Courtyard Lawn"
                      error={errs[`${se.id}.venueArea`]}
                      className="flex-1"
                    />
                    <AppInput
                      label="City"
                      required
                      value={se.city}
                      onChangeText={(city) =>
                        updateSubEventField(index, se.id, { city })
                      }
                      placeholder="e.g., Jaipur"
                      error={errs[`${se.id}.city`]}
                      className="flex-1"
                    />
                  </View>

                  <AppInput
                    label="Event Date"
                    required
                    value={se.eventDate}
                    onChangeText={(eventDate) =>
                      updateSubEventField(index, se.id, { eventDate })
                    }
                    placeholder="2026-12-23"
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                    rightIcon={
                      Platform.OS !== 'web' ? (
                        <Pressable
                          onPress={() =>
                            setActivePicker({
                              draftIndex: index,
                              subEventId: se.id,
                              field: 'eventDate',
                            })
                          }
                          hitSlop={8}
                        >
                          <Calendar
                            color={isDark ? '#FBBF24' : '#1B365D'}
                            size={15}
                          />
                        </Pressable>
                      ) : undefined
                    }
                    error={errs[`${se.id}.eventDate`]}
                  />

                  <View className="flex-row gap-2">
                    <AppInput
                      label="From Date"
                      required
                      value={se.fromDate}
                      onChangeText={(fromDate) =>
                        updateSubEventField(index, se.id, { fromDate })
                      }
                      placeholder="2026-12-23"
                      keyboardType="numbers-and-punctuation"
                      maxLength={10}
                      rightIcon={
                        Platform.OS !== 'web' ? (
                          <Pressable
                            onPress={() =>
                              setActivePicker({
                                draftIndex: index,
                                subEventId: se.id,
                                field: 'fromDate',
                              })
                            }
                            hitSlop={8}
                          >
                            <Calendar
                              color={isDark ? '#FBBF24' : '#1B365D'}
                              size={15}
                            />
                          </Pressable>
                        ) : undefined
                      }
                      error={errs[`${se.id}.fromDate`]}
                      className="flex-1"
                    />
                    <AppInput
                      label="To Date"
                      required
                      value={se.toDate}
                      onChangeText={(toDate) =>
                        updateSubEventField(index, se.id, { toDate })
                      }
                      placeholder="2026-12-23"
                      keyboardType="numbers-and-punctuation"
                      maxLength={10}
                      rightIcon={
                        Platform.OS !== 'web' ? (
                          <Pressable
                            onPress={() =>
                              setActivePicker({
                                draftIndex: index,
                                subEventId: se.id,
                                field: 'toDate',
                              })
                            }
                            hitSlop={8}
                          >
                            <Calendar
                              color={isDark ? '#FBBF24' : '#1B365D'}
                              size={15}
                            />
                          </Pressable>
                        ) : undefined
                      }
                      error={errs[`${se.id}.toDate`]}
                      className="flex-1"
                    />
                  </View>

                  {activePicker &&
                  Platform.OS !== 'web' &&
                  activePicker.draftIndex === index &&
                  activePicker.subEventId === se.id ? (
                    <DateTimePicker
                      value={parseIsoOrToday(se[activePicker.field])}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleDatePickerChange}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          </SectionCard>
        );
      })}

      <AppButton
        label="+ Add Another Event to Batch"
        onPress={handleAddAnother}
        variant="outline"
        leftIcon={<Plus color={isDark ? '#E2E8F0' : '#1B365D'} size={15} />}
      />

      {apiError ? (
        <View className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
          <Text className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            {apiError}
          </Text>
        </View>
      ) : null}

      <AppButton
        label={
          drafts.length > 1
            ? `Create All ${drafts.length} Events`
            : 'Create Event & Sub-Events'
        }
        onPress={handleLaunchAll}
        loading={createEventsMutation.isPending}
        variant="primary"
        className="mt-1"
      />
    </ModalShell>
  );
}
