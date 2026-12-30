import { type Href, router } from "expo-router";
import {
  CalendarPlus,
  ChevronRight,
  Pencil,
  Sparkles,
  Ticket,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import {
  AppButton,
  AppInput,
  AppModal,
  Badge,
  CardActionButtons,
  ChipSelector,
  ConfirmDeleteModal,
  EmptyState,
  FormActionFooter,
  ListSection,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
} from "@/components/common";
import { useThemeControl } from "@/context/theme-context";
import {
  useActiveEvent,
  useDeleteEventMutation,
  useEventTemplatesQuery,
  useEventTypesQuery,
  useInvitedEventsQuery,
  useUpdateEventMutation,
  useUserProfileQuery,
} from "@/hooks/queries/use-event-queries";
import { getApiErrorMessage, handleError } from "@/services/utsav-api";
import { useAppStore } from "@/store/use-app-store";
import type { EventListItem, InvitedEvent, RoleKind } from "@/types/models";

function getEventWorkspaceRoute(role?: RoleKind): Href {
  if (role === "GUEST") return "/event/guest" as Href;
  if (role === "VENDOR") return "/event/vendor" as Href;
  return "/event" as Href;
}

function getRoleBadgeTone(role?: RoleKind) {
  if (role === "GUEST") return "amber" as const;
  if (role === "VENDOR") return "indigo" as const;
  return "emerald" as const;
}

export default function EventMasterScreen() {
  const { isDark } = useThemeControl();
  const { eventList, switchTemplate } = useActiveEvent();
  const {
    isLoading: eventsLoading,
    isRefetching: eventsRefetching,
    refetch: refetchEvents,
  } = useEventTemplatesQuery();

  const userId = useAppStore((s) => s.userId);
  const mobile = useAppStore((s) => s.mobile);
  const currentUser = useAppStore((s) => s.currentUser);
  const activeEventRights = useAppStore((s) => s.activeEventRights);
  const setActiveEventContext = useAppStore((s) => s.setActiveEventContext);
  const showToast = useAppStore((s) => s.showToast);
  const updateEventMutation = useUpdateEventMutation();
  const deleteEventMutation = useDeleteEventMutation();
  const [editingEvent, setEditingEvent] = useState<EventListItem | null>(null);
  const [editEventName, setEditEventName] = useState("");
  const [editEventTypeId, setEditEventTypeId] = useState<number>(0);
  const [editError, setEditError] = useState("");
  const [deletingEvent, setDeletingEvent] = useState<EventListItem | null>(
    null,
  );

  const { data: eventTypes = [] } = useEventTypesQuery();

  const {
    data: userProfile,
    isRefetching: userRefetching,
    refetch: refetchUserProfile,
  } = useUserProfileQuery(userId);
  const {
    data: invitedEvents = [],
    isLoading: invitedLoading,
    isRefetching: invitedRefetching,
    refetch: refetchInvited,
  } = useInvitedEventsQuery(Boolean(userId || mobile));
  const isRefreshing = eventsRefetching || invitedRefetching || userRefetching;
  const displayName =
    userProfile?.name || currentUser.name || mobile || "Account";

  const canEditEvent = (ev: EventListItem) => {
    const explicit = activeEventRights.EVENT_MASTER;
    if (explicit) return explicit.isEdit;
    const isOwner =
      Boolean(userId) &&
      Boolean(ev.ownerUserId) &&
      String(ev.ownerUserId) === String(userId);
    const roleForEvent = ev.roleKind ?? (isOwner ? "HOST" : undefined);
    return roleForEvent === "HOST" || isOwner;
  };

  const openEditModal = (ev: EventListItem) => {
    const matchedTypeId =
      ev.eventTypeId ||
      eventTypes.find(
        (t) =>
          t.typeKey === ev.type ||
          t.eventTypeName.toLowerCase() === (ev.label || "").toLowerCase(),
      )?.eventTypeId ||
      eventTypes[0]?.eventTypeId ||
      0;
    setEditingEvent(ev);
    setEditEventName(ev.title);
    setEditEventTypeId(matchedTypeId);
    setEditError("");
  };

  const handleSaveEditEvent = async () => {
    if (!editingEvent) return;
    const trimmedName = editEventName.trim();
    if (!trimmedName) {
      setEditError("Event name is required.");
      return;
    }
    if (!editEventTypeId || editEventTypeId <= 0) {
      setEditError("Please select an event category.");
      return;
    }
    setEditError("");
    try {
      await updateEventMutation.mutateAsync({
        eventKey: editingEvent.eventId ?? editingEvent.key,
        title: trimmedName,
        eventTypeId: editEventTypeId,
        userId: editingEvent.ownerUserId ?? userId,
      });
      setEditingEvent(null);
      showToast(`Updated event "${trimmedName}".`, "emerald");
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to update event.");
      setEditError(msg);
      handleError(err, { context: "EditEvent" });
    }
  };

  const canDeleteEvent = (ev: EventListItem) => {
    const explicit = activeEventRights.EVENT_MASTER;
    if (explicit) return explicit.isDelete;
    const isOwner =
      Boolean(userId) &&
      Boolean(ev.ownerUserId) &&
      String(ev.ownerUserId) === String(userId);
    const roleForEvent = ev.roleKind ?? (isOwner ? "HOST" : undefined);
    return roleForEvent === "HOST" || isOwner;
  };

  const handleConfirmDeleteEvent = async () => {
    if (!deletingEvent) return;
    const target = deletingEvent;
    try {
      await deleteEventMutation.mutateAsync(target.eventId ?? target.key);
      setDeletingEvent(null);
      showToast(`Deleted event "${target.title}".`, "amber");
    } catch (err) {
      handleError(err, { context: "DeleteEvent" });
    }
  };

  const handleRefreshAll = () => {
    void refetchEvents();
    void refetchInvited();
    if (userId) void refetchUserProfile();
  };

  const handleOpenMyEvent = (ev: EventListItem) => {
    const resolvedRole: RoleKind = ev.roleKind ?? "HOST";
    const targetEventId = ev.eventId ?? ev.key;
    setActiveEventContext({
      eventTemplateKey: ev.key,
      eventId: targetEventId,
      role: resolvedRole,
      roleId: ev.roleId ?? null,
    });
    switchTemplate(ev.key, { silent: true });
    router.push(getEventWorkspaceRoute(resolvedRole));
  };

  const handleOpenInvitedEvent = (inv: InvitedEvent) => {
    setActiveEventContext({
      eventId: inv.eventId ?? inv.id,
      role: "GUEST",
      roleId: null,
    });
    router.push("/event/guest" as Href);
  };

  return (
    <ScreenShell
      badge="Event Master"
      subtitle={displayName}
      title="All Events"
      refreshing={isRefreshing}
      onRefresh={handleRefreshAll}
    >
      <SectionCard className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            {displayName} • ID #{userId ?? "-"}
          </Text>
        </View>
      </SectionCard>

      <ListSection
        title={`My Events & Assigned Roles (${eventList.length})`}
        actionLabel="+ New Event"
        onAction={() => router.push("/modals/host-event")}
      >
        {eventsLoading ? (
          <SectionCard>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Loading your events...
            </Text>
          </SectionCard>
        ) : eventList.length === 0 ? (
          <SectionCard className="gap-2.5">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              No Events Created Yet
            </Text>
            <Text className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">
              Create an event to automatically assign your Host role in
              USER_EVENT_ROLE_MAPPING and add sub-events.
            </Text>
            <AppButton
              label="Create New Event"
              variant="accent"
              size="md"
              leftIcon={<CalendarPlus color="#0F213E" size={15} />}
              onPress={() => router.push("/modals/host-event")}
            />
          </SectionCard>
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {eventList.map((ev) => {
              const roleLabel = ev.roleLabel || ev.roleKind || "HOST";
              const allowEdit = canEditEvent(ev);
              const allowDelete = canDeleteEvent(ev);
              return (
                <Pressable
                  key={ev.key}
                  onPress={() => handleOpenMyEvent(ev)}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-800 gap-2 shadow-sm"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <Text
                      className="text-sm font-extrabold text-navy-900 dark:text-white flex-1"
                      numberOfLines={1}
                    >
                      {ev.title}
                    </Text>
                    <View className="flex-row items-center gap-1.5">
                      <Badge
                        label={roleLabel}
                        tone={getRoleBadgeTone(ev.roleKind)}
                      />
                      <CardActionButtons
                        variant="icon"
                        itemName={ev.title}
                        onEdit={allowEdit ? () => openEditModal(ev) : undefined}
                        onDelete={
                          allowDelete ? () => setDeletingEvent(ev) : undefined
                        }
                      />
                    </View>
                  </View>

                  <View className="flex-row items-center gap-2 flex-wrap">
                    <Badge label={ev.label || ev.type} tone="navy" />
                    <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                      {[ev.dates, ev.city, `${ev.subEvents.length} sub-events`]
                        .filter(Boolean)
                        .join(" • ")}
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Text className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                      Event ID #{ev.eventId ?? ev.key}
                    </Text>
                    <View className="flex-row items-center gap-0.5">
                      <Text className="text-[10.5px] font-extrabold text-navy-900 dark:text-amber-300">
                        Open Workspace
                      </Text>
                      <ChevronRight color="#94A3B8" size={14} />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ResponsiveGrid>
        )}
      </ListSection>

      <ListSection title={`Events You're Invited To (${invitedEvents.length})`}>
        {invitedLoading ? (
          <SectionCard>
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Checking your invitations...
            </Text>
          </SectionCard>
        ) : invitedEvents.length === 0 ? (
          <EmptyState
            title="No Event Invitations Yet"
            subtitle={
              mobile
                ? `Events where ${mobile} is added as a guest will appear here.`
                : "Events where your mobile number is invited will appear here."
            }
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {invitedEvents.map((inv) => {
              const rsvpUpper = inv.rsvpStatus.toUpperCase();
              const isJoined =
                rsvpUpper === "CONFIRMED" || rsvpUpper === "ACCEPTED";
              const tone =
                isJoined
                  ? "emerald"
                  : rsvpUpper === "DECLINED"
                    ? "rose"
                    : "amber";
              return (
                <Pressable
                  key={inv.id}
                  onPress={() => handleOpenInvitedEvent(inv)}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-800 gap-2"
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-1.5 flex-1">
                      <Ticket color="#D97706" size={14} />
                      <Text
                        className="text-xs font-extrabold text-navy-900 dark:text-white flex-1"
                        numberOfLines={1}
                      >
                        {inv.eventName}
                      </Text>
                    </View>
                    <Badge label={rsvpUpper} tone={tone} />
                  </View>
                  <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                    {[inv.subEventName, inv.date, inv.city || inv.venue]
                      .filter(Boolean)
                      .join(" • ") || "Tap to view RSVP, room & travel info"}
                  </Text>
                  <View className="flex-row items-center justify-between pt-1">
                    <Text className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                      {inv.hostName ? `Host: ${inv.hostName}` : "Guest Role"}
                    </Text>
                    <View className="flex-row items-center gap-0.5">
                      <Text className="text-[10.5px] font-extrabold text-navy-900 dark:text-white">
                        Open Invite
                      </Text>
                      <ChevronRight color="#94A3B8" size={14} />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ResponsiveGrid>
        )}
      </ListSection>
      <AppModal
        visible={Boolean(editingEvent)}
        onClose={() => setEditingEvent(null)}
        badge="Edit Event"
        title={editingEvent?.title || "Update Event"}
        subtitle={`Event ID #${editingEvent?.eventId ?? editingEvent?.key ?? "-"}`}
        icon={<Pencil color="#FBBF24" size={18} />}
        footer={
          <FormActionFooter
            submitLabel="Save Changes"
            onSubmit={handleSaveEditEvent}
            onCancel={() => setEditingEvent(null)}
            submitVariant="accent"
            loading={updateEventMutation.isPending}
          />
        }
      >
        <View className="gap-3.5">
          <AppInput
            label="Event Name *"
            value={editEventName}
            onChangeText={setEditEventName}
            placeholder="e.g. Sharma-Kapoor Wedding"
            error={editError && !editEventName.trim() ? editError : undefined}
          />

          <View className="gap-1.5">
            <Text className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Event Category *
            </Text>
            {eventTypes.length > 0 ? (
              <ChipSelector
                items={eventTypes.map((t) => ({
                  value: String(t.eventTypeId),
                  label: t.eventTypeName,
                }))}
                selectedValue={String(editEventTypeId)}
                onSelect={(val) => setEditEventTypeId(Number(val))}
                wrap
              />
            ) : (
              <Text className="text-xs text-slate-500 dark:text-slate-400">
                Loading event categories...
              </Text>
            )}
          </View>

          {editError && editEventName.trim() ? (
            <Text className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {editError}
            </Text>
          ) : null}
        </View>
      </AppModal>
      <ConfirmDeleteModal
        visible={Boolean(deletingEvent)}
        onClose={() => setDeletingEvent(null)}
        onConfirm={handleConfirmDeleteEvent}
        title="Delete Event?"
        subtitle={deletingEvent?.label || "Event Master"}
        headline={deletingEvent ? `Remove "${deletingEvent.title}"?` : ""}
        description="This permanently deletes the event from /api/events and removes its workspace access."
        loading={deleteEventMutation.isPending}
      />
    </ScreenShell>
  );
}
