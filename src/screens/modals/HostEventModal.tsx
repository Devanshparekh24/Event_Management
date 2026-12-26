import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { type Href, router } from "expo-router";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react-native";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";

import { AppButton } from "@/components/ui/AppButton";
import { AppInput } from "@/components/ui/AppInput";
import { Badge } from "@/components/ui/Badge";
import { ChipSelector } from "@/components/ui/ChipSelector";
import { ModalShell } from "@/components/ui/ModalShell";
import { SectionCard } from "@/components/ui/SectionCard";
import { useThemeControl } from "@/context/theme-context";
import {
  useActiveEvent,
  useCreateEventsMutation,
  useEventTypesQuery,
  useSubEventsQuery,
} from "@/hooks/queries/use-event-queries";
import { hostEventSchema } from "@/schemas/event.schema";
import { getApiErrorMessage, handleError } from "@/services/utsav-api";
import { useAppStore } from "@/store/use-app-store";
import type { EventTypeKey, SubEventCatalogItem } from "@/types/models";
import {
  formatIsoDate,
  getTodayIsoDate,
  isToDateOnOrAfterFromDate,
  parseIsoOrToday,
} from "@/utils/date";
import { validateWithZod } from "@/utils/validation";

type SubEventDateField = "eventDate" | "fromDate" | "toDate";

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

function createSubEventFromCatalog(
  item: SubEventCatalogItem,
  defaultCity = "",
  id?: string,
): DraftSubEventItem {
  const today = getTodayIsoDate();
  return {
    id: id || `se-${item.subEventId}`,
    sourceSubEventId: item.subEventId,
    name: item.name,
    venueArea: item.venueArea,
    city: item.city || defaultCity,
    eventDate: item.eventDate || today,
    fromDate: item.fromDate || item.eventDate || today,
    toDate: item.toDate || item.eventDate || today,
  };
}

function createBlankSubEvent(
  defaultCity = "",
  id = "se-initial",
): DraftSubEventItem {
  const today = getTodayIsoDate();
  return {
    id,
    name: "",
    venueArea: "",
    city: defaultCity,
    eventDate: today,
    fromDate: today,
    toDate: today,
  };
}

function StepHeader({
  step,
  title,
  hint,
  actionLabel,
  onAction,
}: {
  step: number;
  title: string;
  hint: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
      <View className="flex-row items-center gap-2.5 flex-1">
        <View className="h-8 w-8 items-center justify-center rounded-xl bg-navy-900 dark:bg-amber-500">
          <Text className="text-xs font-extrabold text-white dark:text-navy-950">
            {step}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm font-extrabold text-navy-900 dark:text-white">
            {title}
          </Text>
          <Text className="text-[11px] text-slate-500 dark:text-slate-400">
            {hint}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onAction}
        hitSlop={8}
        accessibilityRole="button"
        className="flex-row items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 active:opacity-70"
      >
        <RefreshCw color="#64748B" size={11} />
        <Text className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
          {actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}

function LoadingRow({ label }: { label: string }) {
  return (
    <View className="flex-row items-center gap-2 py-1">
      <ActivityIndicator size="small" />
      <Text className="text-xs text-slate-500 dark:text-slate-400">
        {label}
      </Text>
    </View>
  );
}

function DateField({
  label,
  value,
  error,
  iconColor,
  className,
  onChangeText,
  onOpenPicker,
}: {
  label: string;
  value: string;
  error?: string;
  iconColor: string;
  className?: string;
  onChangeText: (value: string) => void;
  onOpenPicker: () => void;
}) {
  return (
    <AppInput
      label={label}
      required
      value={value}
      onChangeText={onChangeText}
      placeholder="YYYY-MM-DD"
      keyboardType="numbers-and-punctuation"
      maxLength={10}
      rightIcon={
        Platform.OS !== "web" ? (
          <Pressable
            onPress={onOpenPicker}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Pick ${label}`}
          >
            <Calendar color={iconColor} size={15} />
          </Pressable>
        ) : undefined
      }
      error={error}
      className={className}
    />
  );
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

  const defaultCity = currentUser.city?.trim() || "";

  const [eventTypeId, setEventTypeId] = useState<number | undefined>(undefined);
  const [typeKey, setTypeKey] = useState<EventTypeKey | undefined>(undefined);
  const [title, setTitle] = useState("");
  const nextIdRef = useRef(1);
  const [subEvents, setSubEvents] = useState<DraftSubEventItem[]>(() => [
    createBlankSubEvent(defaultCity, "se-initial"),
  ]);
  const [expandedSubEventId, setExpandedSubEventId] =
    useState<string>("se-initial");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [activePicker, setActivePicker] = useState<{
    subEventId: string;
    field: SubEventDateField;
  } | null>(null);

  const matchedType =
    (eventTypeId
      ? backendEventTypes.find((t) => t.eventTypeId === eventTypeId)
      : undefined) ?? backendEventTypes[0];

  const resolvedEventTypeId = eventTypeId ?? matchedType?.eventTypeId;
  const resolvedTypeKey = typeKey ?? matchedType?.typeKey;
  const resolvedTypeLabel = matchedType?.eventTypeName || "Select Category";

  // Deduplicate fetched /sub-events by name for quick-add chips
  const subEventCatalog: SubEventCatalogItem[] = [];
  const seenNames = new Set<string>();
  backendSubEvents.forEach((se) => {
    const key = se.name.trim().toLowerCase();
    if (!key || seenNames.has(key)) return;
    seenNames.add(key);
    subEventCatalog.push(se);
  });

  const clearErrorPrefix = (prefix: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      let changed = false;
      Object.keys(next).forEach((key) => {
        if (key === prefix || key.startsWith(prefix)) {
          delete next[key];
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  };

  const updateSubEventField = (
    subEventId: string,
    patch: Partial<DraftSubEventItem>,
  ) => {
    setSubEvents((prev) =>
      prev.map((se) => {
        if (se.id !== subEventId) return se;
        const next = { ...se, ...patch };
        if (patch.eventDate !== undefined) {
          if (se.fromDate === se.eventDate) next.fromDate = patch.eventDate;
          if (se.toDate === se.eventDate) next.toDate = patch.eventDate;
        }
        if (
          patch.fromDate !== undefined &&
          !isToDateOnOrAfterFromDate(patch.fromDate, next.toDate)
        ) {
          next.toDate = patch.fromDate;
        }
        return next;
      }),
    );
    clearErrorPrefix(`${subEventId}.`);
  };

  const handleAddSubEvent = () => {
    const last = subEvents[subEvents.length - 1];
    const newId = `se-${nextIdRef.current++}`;
    const today = getTodayIsoDate();
    const newItem: DraftSubEventItem = {
      id: newId,
      name: "",
      venueArea: "",
      city: last?.city || defaultCity,
      eventDate: last?.eventDate || today,
      fromDate: last?.fromDate || today,
      toDate: last?.toDate || today,
    };
    setSubEvents((prev) => [...prev, newItem]);
    setExpandedSubEventId(newId);
    clearErrorPrefix("subEvents");
  };

  const handleRemoveSubEvent = (subEventId: string) => {
    if (subEvents.length <= 1) return;
    const remaining = subEvents.filter((se) => se.id !== subEventId);
    setSubEvents(remaining);
    clearErrorPrefix(`${subEventId}.`);
    if (expandedSubEventId === subEventId && remaining[0]) {
      setExpandedSubEventId(remaining[0].id);
    }
  };

  const handleDatePickerChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    const target = activePicker;
    if (Platform.OS === "android") {
      setActivePicker(null);
    }
    if (event.type === "set" && selectedDate && target) {
      updateSubEventField(target.subEventId, {
        [target.field]: formatIsoDate(selectedDate),
      });
    }
  };

  const handleCreateEvent = async () => {
    const subEventsPayload = subEvents.map((se) => ({
      name: se.name.trim() || se.venueArea.trim(),
      venueArea: se.venueArea,
      city: se.city,
      eventDate: se.eventDate,
      fromDate: se.fromDate,
      toDate: se.toDate,
    }));

    const result = validateWithZod(hostEventSchema, {
      typeKey: resolvedTypeKey,
      eventTypeId: resolvedEventTypeId,
      title,
      city: subEvents[0]?.city || defaultCity,
      dates: subEvents[0]?.eventDate || getTodayIsoDate(),
      venue: subEvents[0]?.venueArea || "",
      includeStarterSubEvents: true,
      subEvents: subEventsPayload,
    });

    if (!result.success) {
      const mappedErrors: Record<string, string | undefined> = {
        ...result.errors,
      };
      let firstInvalidSubId: string | null = null;
      Object.entries(result.errors).forEach(([path, msg]) => {
        const match = path.match(/^subEvents\.(\d+)\.(.+)$/);
        if (match) {
          const subIdx = Number(match[1]);
          const fieldName = match[2];
          const subRow = subEvents[subIdx];
          if (subRow) {
            mappedErrors[`${subRow.id}.${fieldName}`] = msg;
            if (!firstInvalidSubId) firstInvalidSubId = subRow.id;
          }
        }
      });
      setErrors(mappedErrors);
      if (firstInvalidSubId) {
        setExpandedSubEventId(firstInvalidSubId);
      }
      showToast(result.firstError, "amber");
      return;
    }

    setErrors({});
    setApiError(null);
    try {
      const res = await createEventsMutation.mutateAsync([result.data]);
      const firstKey = res.createdKeys[0];
      if (firstKey) {
        const fullRights = {
          isView: true,
          isAdd: true,
          isEdit: true,
          isDelete: true,
          isSpecial: false,
        };
        setActiveEventContext({
          eventTemplateKey: firstKey,
          eventId: firstKey,
          role: "HOST",
          rights: {
            EVENT_MASTER: { ...fullRights, screenCode: "EVENT_MASTER" },
            HOST_DASHBOARD: { ...fullRights, screenCode: "HOST_DASHBOARD" },
            SUB_EVENTS: { ...fullRights, screenCode: "SUB_EVENTS" },
            GUESTS: { ...fullRights, screenCode: "GUESTS" },
            OPERATIONS: { ...fullRights, screenCode: "OPERATIONS" },
            CATERER: { ...fullRights, screenCode: "CATERER" },
            VENDORS: { ...fullRights, screenCode: "VENDORS" },
          },
        });
        switchTemplate(firstKey, { silent: true });
      }

      showToast(
        `Created "${result.data.title}" with ${result.data.subEvents.length} sub-event(s)!`,
      );
      router.replace("/(events)" as Href);
    } catch (err) {
      handleError(err, { context: "CreateEvent", setError: setApiError });
    }
  };

  const accentIcon = isDark ? "#FBBF24" : "#1B365D";
  const typeOptions = backendEventTypes.map((t) => ({
    value: String(t.eventTypeId),
    label: t.eventTypeName,
    typeKey: t.typeKey,
    eventTypeId: t.eventTypeId,
  }));
  const selectedTypeValue = resolvedEventTypeId
    ? String(resolvedEventTypeId)
    : "";

  return (
    <ModalShell title="Create Event & Sub-Events">
      {/* Step 1: Event Master */}
      <SectionCard className="gap-3.5">
        <StepHeader
          step={1}
          title="Event Details"
          hint="Select category and name your main event"
          actionLabel="Refresh"
          onAction={() => void refetchEventTypes()}
        />

        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Category *
          </Text>
          <Badge label={resolvedTypeLabel} tone="navy" />
        </View>

        {eventTypesLoading ? (
          <LoadingRow label="Loading categories..." />
        ) : eventTypesError ? (
          <Text className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {getApiErrorMessage(
              eventTypesErrorObj,
              "Could not load event categories",
            )}
          </Text>
        ) : typeOptions.length === 0 ? (
          <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            No event categories are available yet.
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
              setTypeKey(chosen.typeKey);
              setEventTypeId(chosen.eventTypeId);
              clearErrorPrefix("eventTypeId");
            }}
            wrap
          />
        )}

        {errors.eventTypeId ? (
          <Text className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            {errors.eventTypeId}
          </Text>
        ) : null}

        <AppInput
          label="Event Name"
          required
          value={title}
          onChangeText={(val) => {
            setTitle(val);
            clearErrorPrefix("title");
          }}
          placeholder="e.g., Sharma Royal Wedding"
          error={errors.title}
        />
      </SectionCard>

      {/* Step 2: Multiple Sub-Events */}
      <SectionCard className="gap-3.5">
        {errors.subEvents ? (
          <Text className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            {errors.subEvents}
          </Text>
        ) : null}

        <View className="gap-2.5">
          {subEvents.map((se, seIdx) => {
            const hasError = Object.keys(errors).some(
              (key) => key.startsWith(`${se.id}.`) && errors[key],
            );
            const isOpen = hasError || expandedSubEventId === se.id;
            const headerTitle =
              se.name.trim() ||
              se.venueArea.trim() ||
              `Sub-Event #${seIdx + 1}`;
            const summary = [se.venueArea.trim(), se.city.trim(), se.eventDate]
              .filter(Boolean)
              .join(" • ");
            const pickDate = (field: SubEventDateField) =>
              setActivePicker({ subEventId: se.id, field });

            return (
              <View
                key={se.id}
                className={`overflow-hidden rounded-2xl border bg-slate-50 dark:bg-slate-800/60 ${
                  hasError
                    ? "border-rose-300 dark:border-rose-500/50"
                    : isOpen
                      ? "border-navy-300 dark:border-amber-500/50"
                      : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <View className="flex-row items-center gap-2 p-3">
                  <Pressable
                    onPress={() =>
                      setExpandedSubEventId((prev) =>
                        prev === se.id ? "" : se.id,
                      )
                    }
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isOpen }}
                    className="flex-1 flex-row items-center gap-2.5"
                  >
                    <View className="h-6 w-6 items-center justify-center rounded-lg bg-navy-100 dark:bg-navy-900">
                      <Text className="text-[11px] font-extrabold text-navy-900 dark:text-amber-300">
                        {seIdx + 1}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-xs font-extrabold text-navy-900 dark:text-white"
                        numberOfLines={1}
                      >
                        {headerTitle}
                      </Text>
                      {summary ? (
                        <Text
                          className="text-[11px] text-slate-500 dark:text-slate-400"
                          numberOfLines={1}
                        >
                          {summary}
                        </Text>
                      ) : null}
                    </View>
                    {isOpen ? (
                      <ChevronUp color="#94A3B8" size={16} />
                    ) : (
                      <ChevronDown color="#94A3B8" size={16} />
                    )}
                  </Pressable>
                  {subEvents.length > 1 ? (
                    <Pressable
                      onPress={() => handleRemoveSubEvent(se.id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove sub-event ${seIdx + 1}`}
                      className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 active:opacity-70"
                    >
                      <Trash2
                        color={isDark ? "#FB7185" : "#E11D48"}
                        size={14}
                      />
                    </Pressable>
                  ) : null}
                </View>

                {isOpen ? (
                  <View className="gap-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
                    <AppInput
                      label="Sub-Event Name"
                      value={se.name}
                      onChangeText={(name) =>
                        updateSubEventField(se.id, { name })
                      }
                      placeholder="e.g., Mehendi, Haldi, Sangeet"
                    />

                    <View className="flex-row gap-2">
                      <AppInput
                        label="Venue Place"
                        required
                        value={se.venueArea}
                        onChangeText={(venueArea) =>
                          updateSubEventField(se.id, { venueArea })
                        }
                        placeholder="e.g., Courtyard Lawn"
                        error={errors[`${se.id}.venueArea`]}
                        className="flex-1"
                      />
                      <AppInput
                        label="City"
                        required
                        value={se.city}
                        onChangeText={(city) =>
                          updateSubEventField(se.id, { city })
                        }
                        placeholder="e.g., Jaipur"
                        error={errors[`${se.id}.city`]}
                        className="flex-1"
                      />
                    </View>

                    <DateField
                      label="Event Date"
                      value={se.eventDate}
                      error={errors[`${se.id}.eventDate`]}
                      iconColor={accentIcon}
                      onChangeText={(eventDate) =>
                        updateSubEventField(se.id, { eventDate })
                      }
                      onOpenPicker={() => pickDate("eventDate")}
                    />

                    <View className="flex-row gap-2">
                      <DateField
                        label="From Date"
                        value={se.fromDate}
                        error={errors[`${se.id}.fromDate`]}
                        iconColor={accentIcon}
                        onChangeText={(fromDate) =>
                          updateSubEventField(se.id, { fromDate })
                        }
                        onOpenPicker={() => pickDate("fromDate")}
                        className="flex-1"
                      />
                      <DateField
                        label="To Date"
                        value={se.toDate}
                        error={errors[`${se.id}.toDate`]}
                        iconColor={accentIcon}
                        onChangeText={(toDate) =>
                          updateSubEventField(se.id, { toDate })
                        }
                        onOpenPicker={() => pickDate("toDate")}
                        className="flex-1"
                      />
                    </View>

                    {activePicker &&
                    Platform.OS !== "web" &&
                    activePicker.subEventId === se.id ? (
                      <View>
                        <DateTimePicker
                          value={parseIsoOrToday(se[activePicker.field])}
                          mode="date"
                          minimumDate={
                            activePicker.field === "toDate"
                              ? parseIsoOrToday(se.fromDate)
                              : undefined
                          }
                          display={
                            Platform.OS === "ios" ? "spinner" : "default"
                          }
                          onChange={handleDatePickerChange}
                        />
                        {Platform.OS === "ios" ? (
                          <AppButton
                            label="Done"
                            size="sm"
                            variant="outline"
                            onPress={() => setActivePicker(null)}
                          />
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <AppButton
          label="Add Another Sub-Event"
          onPress={handleAddSubEvent}
          variant="outline"
          size="sm"
          leftIcon={<Plus color={isDark ? "#E2E8F0" : "#1B365D"} size={15} />}
        />
      </SectionCard>

      {apiError ? (
        <View className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3">
          <Text className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            {apiError}
          </Text>
        </View>
      ) : null}

      <View className="gap-2 pt-1">
        <Text className="text-center text-[11px] text-slate-500 dark:text-slate-400">
          {title.trim() || "New Event"} • {subEvents.length} sub-event
          {subEvents.length === 1 ? "" : "s"}
        </Text>
        <AppButton
          label={`Create Event (${subEvents.length} Sub-Event${subEvents.length === 1 ? "" : "s"})`}
          onPress={handleCreateEvent}
          loading={createEventsMutation.isPending}
          variant="primary"
        />
      </View>
    </ModalShell>
  );
}
