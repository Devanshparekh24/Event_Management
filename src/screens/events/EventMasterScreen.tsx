import { router } from 'expo-router';
import {
  CalendarPlus,
  ChevronRight,
  Plus,
  RefreshCw,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  AppButton,
  Badge,
  ConfirmDeleteModal,
  EmptyState,
  ListSection,
  ResponsiveGrid,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { useThemeControl } from '@/context/theme-context';
import {
  useActiveEvent,
  useDeleteEventMutation,
  useEventTemplatesQuery,
  useInvitedEventsQuery,
  useUserRightsQuery,
} from '@/hooks/queries/use-event-queries';
import { handleError } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type {
  EventListItem,
  InvitedEvent,
  RoleKind,
  ScreenAccessRights,
} from '@/types/models';

function getEventWorkspaceRoute(role?: RoleKind) {
  if (role === 'GUEST') return '/(guest)' as const;
  if (role === 'VENDOR') return '/(vendor)' as const;
  return '/(host)' as const;
}

function getRoleBadgeTone(role?: RoleKind) {
  if (role === 'GUEST') return 'amber' as const;
  if (role === 'VENDOR') return 'indigo' as const;
  return 'emerald' as const;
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
  const deleteEventMutation = useDeleteEventMutation();
  const [deletingEvent, setDeletingEvent] = useState<EventListItem | null>(
    null,
  );

  const {
    data: invitedEvents = [],
    isLoading: invitedLoading,
    refetch: refetchInvited,
  } = useInvitedEventsQuery(Boolean(userId || mobile));
  const { data: userRightsList = [], refetch: refetchUserRights } =
    useUserRightsQuery(Boolean(userId));

  const findEventRights = (eventId?: string | number | null) => {
    if (!eventId) return undefined;
    return userRightsList.find((r) => String(r.eventId) === String(eventId));
  };

  const buildRightsMap = (
    eventId?: string | number | null,
  ): Record<string, ScreenAccessRights> => {
    const match = findEventRights(eventId);
    if (!match) return {};
    const flags: ScreenAccessRights = {
      isView: match.isView,
      isAdd: match.isAdd,
      isEdit: match.isEdit,
      isDelete: match.isDelete,
      isSpecial: match.isSpecial,
    };
    return {
      EVENT_MASTER: { ...flags, screenCode: 'EVENT_MASTER' },
      HOST_DASHBOARD: { ...flags, screenCode: 'HOST_DASHBOARD' },
      SUB_EVENTS: { ...flags, screenCode: 'SUB_EVENTS' },
      GUESTS: { ...flags, screenCode: 'GUESTS' },
      OPERATIONS: { ...flags, screenCode: 'OPERATIONS' },
      CATERER: { ...flags, screenCode: 'CATERER' },
      VENDORS: { ...flags, screenCode: 'VENDORS' },
    };
  };

  const canDeleteEvent = (ev: EventListItem) => {
    const dbRights = findEventRights(ev.eventId ?? ev.key);
    if (dbRights) return dbRights.isDelete;
    const explicit = activeEventRights.EVENT_MASTER;
    if (explicit) return explicit.isDelete;
    const isOwner =
      Boolean(userId) &&
      Boolean(ev.ownerUserId) &&
      String(ev.ownerUserId) === String(userId);
    const roleForEvent = ev.roleKind ?? (isOwner ? 'HOST' : undefined);
    return roleForEvent === 'HOST' || isOwner;
  };

  const handleConfirmDeleteEvent = async () => {
    if (!deletingEvent) return;
    const target = deletingEvent;
    try {
      await deleteEventMutation.mutateAsync(target.eventId ?? target.key);
      setDeletingEvent(null);
      showToast(`Deleted event "${target.title}".`, 'amber');
    } catch (err) {
      handleError(err, { context: 'DeleteEvent' });
    }
  };

  const handleRefreshAll = () => {
    void refetchEvents();
    void refetchInvited();
    void refetchUserRights();
  };

  const handleOpenMyEvent = (ev: EventListItem) => {
    const resolvedRole: RoleKind = ev.roleKind ?? 'HOST';
    const targetEventId = ev.eventId ?? ev.key;
    setActiveEventContext({
      eventTemplateKey: ev.key,
      eventId: targetEventId,
      role: resolvedRole,
      roleId: ev.roleId ?? null,
      rights: buildRightsMap(targetEventId),
    });
    switchTemplate(ev.key, { silent: true });
    router.push(getEventWorkspaceRoute(resolvedRole));
  };

  const handleOpenInvitedEvent = (inv: InvitedEvent) => {
    setActiveEventContext({
      eventId: inv.eventId ?? inv.id,
      role: 'GUEST',
      roleId: null,
    });
    router.push('/(guest)');
  };

  return (
    <ScreenShell
      badge="Event Master"
      subtitle={currentUser.name || mobile || 'Your Workspace'}
      title="All Events"
      rightSlot={
        <>
          <Pressable
            onPress={handleRefreshAll}
            className="bg-white/10 px-2.5 py-1.5 rounded-xl border border-white/15 flex-row items-center gap-1"
          >
            <RefreshCw
              color="#E2E8F0"
              size={12}
            />
            <Text className="text-white font-bold text-[10px]">
              {eventsRefetching ? '...' : 'Sync'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-amber-500 px-2.5 py-1.5 rounded-xl flex-row items-center gap-1 shadow-sm"
          >
            <Plus color="#0F213E" size={12} />
            <Text className="text-navy-950 font-extrabold text-[10px]">
              Create
            </Text>
          </Pressable>
        </>
      }
    >
      <SectionCard className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={() => router.push('/(events)/settings')}
            className="bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-700/50 px-2.5 py-1 rounded-full"
          >
            <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {currentUser.name || mobile || 'Account'} • ID #{userId ?? '-'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/modals/host-event')}
            className="bg-amber-100 dark:bg-amber-500/20 px-2.5 py-1 rounded-full"
          >
            <Text className="text-[10px] font-extrabold text-navy-900 dark:text-amber-300">
              + Create Event
            </Text>
          </Pressable>
        </View>

        <View className="flex-row items-center gap-2 px-3 py-2 rounded-xl bg-navy-50 dark:bg-navy-900/40 border border-navy-200/60 dark:border-navy-700/60">
          <Sparkles color={isDark ? '#FBBF24' : '#1B365D'} size={15} />
          <Text className="text-[11px] font-semibold text-navy-900 dark:text-slate-200 flex-1">
            Tap any event below to open its workspace with your assigned role
            and screen rights.
          </Text>
        </View>
      </SectionCard>

      <ListSection
        title={`My Events & Assigned Roles (${eventList.length})`}
        actionLabel="+ New Event"
        onAction={() => router.push('/modals/host-event')}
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
              onPress={() => router.push('/modals/host-event')}
            />
          </SectionCard>
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {eventList.map((ev) => {
              const roleLabel = ev.roleLabel || ev.roleKind || 'HOST';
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
                      {allowDelete ? (
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            setDeletingEvent(ev);
                          }}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel={`Delete ${ev.title}`}
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30"
                        >
                          <Trash2
                            color={isDark ? '#FB7185' : '#E11D48'}
                            size={13}
                          />
                        </Pressable>
                      ) : null}
                    </View>
                  </View>

                  <View className="flex-row items-center gap-2 flex-wrap">
                    <Badge label={ev.label || ev.type} tone="navy" />
                    <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                      {[ev.dates, ev.city, `${ev.subEvents.length} sub-events`]
                        .filter(Boolean)
                        .join(' • ')}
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
                : 'Events where your mobile number is invited will appear here.'
            }
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {invitedEvents.map((inv) => {
              const rsvpUpper = inv.rsvpStatus.toUpperCase();
              const tone =
                rsvpUpper === 'CONFIRMED'
                  ? 'emerald'
                  : rsvpUpper === 'DECLINED'
                    ? 'rose'
                    : 'amber';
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
                      .join(' • ') || 'Tap to view RSVP, room & travel info'}
                  </Text>
                  <View className="flex-row items-center justify-between pt-1">
                    <Text className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                      {inv.hostName ? `Host: ${inv.hostName}` : 'Guest Role'}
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
      <ConfirmDeleteModal
        visible={Boolean(deletingEvent)}
        onClose={() => setDeletingEvent(null)}
        onConfirm={handleConfirmDeleteEvent}
        title="Delete Event?"
        subtitle={deletingEvent?.label || 'Event Master'}
        headline={deletingEvent ? `Remove "${deletingEvent.title}"?` : ''}
        description="This permanently deletes the event from /api/events and removes its workspace access."
        loading={deleteEventMutation.isPending}
      />
    </ScreenShell>
  );
}
