import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import type { CreateEventsInputWithUser } from '@/services/api-types';
import { utsavApi } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type {
  EventListItem,
  EventTemplate,
  EventTemplatesMap,
  InvitedEvent,
} from '@/types/models';

const EMPTY_EVENT_TEMPLATE: EventTemplate = {
  type: 'WEDDING',
  label: '',
  title: '',
  dates: '',
  city: '',
  venue: '',
  subEvents: [],
};

const EMPTY_EVENT_TEMPLATES: EventTemplatesMap = {};

export function useUserProfileQuery(userId?: string | number | null) {
  return useQuery({
    queryKey: queryKeys.userById(userId ?? 'anon'),
    queryFn: () => utsavApi.fetchUserById(userId!),
    enabled: Boolean(userId),
    retry: false,
  });
}

export function useEventTypesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.eventTypes,
    queryFn: utsavApi.fetchEventTypes,
    enabled,
    retry: false,
  });
}

export function useSubEventsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.subEvents,
    queryFn: utsavApi.fetchSubEvents,
    enabled,
    retry: false,
  });
}

export function useEventTemplatesQuery() {
  const userId = useAppStore((s) => s.userId);
  return useQuery({
    queryKey: [...queryKeys.eventTemplates, userId ?? 'anon'],
    queryFn: () => utsavApi.fetchEventTemplates(userId),
    enabled: Boolean(userId),
    retry: false,
  });
}

export function useUserEventRoleMappingsQuery(enabled = true) {
  const userId = useAppStore((s) => s.userId);
  return useQuery({
    queryKey: [...queryKeys.userEventRoleMappings, userId ?? 'anon'],
    queryFn: () => utsavApi.fetchUserEventRoleMappings(userId),
    enabled: enabled && Boolean(userId),
    retry: false,
  });
}

export function useUserEventMappingsQuery(enabled = true) {
  const userId = useAppStore((s) => s.userId);
  return useQuery({
    queryKey: [...queryKeys.userEventMappings, userId ?? 'anon'],
    queryFn: () => utsavApi.fetchUserEventMappings(userId),
    enabled: enabled && Boolean(userId),
    retry: false,
  });
}

export function useUserEventScreenMappingsQuery(
  eventId?: string | number | null,
  enabled = true,
) {
  const userId = useAppStore((s) => s.userId);
  return useQuery({
    queryKey: [
      ...queryKeys.userEventScreenMappings,
      userId ?? 'anon',
      eventId ?? 'all',
    ],
    queryFn: () => utsavApi.fetchUserEventScreenMappings({ userId, eventId }),
    enabled: enabled && Boolean(userId),
    retry: false,
  });
}

export function useScreensQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.screens,
    queryFn: utsavApi.fetchScreens,
    enabled,
    retry: false,
  });
}

export function useRoleScreenAccessQuery(
  roleId?: string | number | null,
  enabled = true,
) {
  return useQuery({
    queryKey: [...queryKeys.roleScreenAccess, roleId ?? 'all'],
    queryFn: () => utsavApi.fetchRoleScreenAccess(roleId),
    enabled,
    retry: false,
  });
}

export function useInvitedEventsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.invitedEvents,
    queryFn: async () => [] as InvitedEvent[],
    enabled,
    retry: false,
  });
}

export function useActiveEvent() {
  const qc = useQueryClient();
  const { data: eventTemplates = EMPTY_EVENT_TEMPLATES } =
    useEventTemplatesQuery();
  const eventTemplateKey = useAppStore((s) => s.eventTemplateKey);
  const setEventTemplateKey = useAppStore((s) => s.setEventTemplateKey);
  const setCatererDate = useAppStore((s) => s.setCatererDate);
  const setCatererMeal = useAppStore((s) => s.setCatererMeal);
  const showToast = useAppStore((s) => s.showToast);

  const eventKeys = Object.keys(eventTemplates);
  const resolvedKey = eventTemplates[eventTemplateKey]
    ? eventTemplateKey
    : eventKeys[0] || '';
  const activeTemplate =
    (resolvedKey ? eventTemplates[resolvedKey] : undefined) ||
    EMPTY_EVENT_TEMPLATE;
  const eventList: EventListItem[] = eventKeys.map((key) => ({
    key,
    ...eventTemplates[key],
  }));

  const switchTemplate = (
    key: string,
    { silent = false }: { silent?: boolean } = {},
  ) => {
    const latestTemplates =
      qc.getQueryData<typeof eventTemplates>(queryKeys.eventTemplates) ||
      eventTemplates;
    const tpl = latestTemplates[key];
    if (!tpl) return;
    setEventTemplateKey(key);
    if (tpl.subEvents.length > 0) {
      setCatererDate(tpl.subEvents[0].date);
      setCatererMeal(tpl.subEvents[0].meals[0] || 'Dinner');
    }
    if (!silent) {
      showToast(`Switched event to ${tpl.title}`);
    }
  };

  return {
    eventTemplates,
    eventList,
    eventTemplateKey: resolvedKey,
    activeTemplate,
    switchTemplate,
  };
}

export function useCreateEventsMutation() {
  const qc = useQueryClient();
  const userId = useAppStore((s) => s.userId);

  return useMutation({
    mutationFn: (
      input: Parameters<typeof utsavApi.createEvents>[0],
    ) => {
      if (
        input &&
        typeof input === 'object' &&
        !Array.isArray(input) &&
        'events' in input
      ) {
        const payload: CreateEventsInputWithUser = {
          events: input.events,
          userId: input.userId ?? userId,
        };
        return utsavApi.createEvents(payload);
      }
      return utsavApi.createEvents({
        events: input,
        userId,
      });
    },
    onSuccess: ({ eventTemplates, households }) => {
      qc.setQueryData(
        [...queryKeys.eventTemplates, userId ?? 'anon'],
        eventTemplates,
      );
      qc.invalidateQueries({ queryKey: queryKeys.eventTemplates });
      qc.invalidateQueries({ queryKey: queryKeys.subEvents });
      qc.invalidateQueries({ queryKey: queryKeys.userEventMappings });
      qc.invalidateQueries({ queryKey: queryKeys.userEventScreenMappings });
      if (Array.isArray(households)) {
        qc.setQueryData(queryKeys.households, households);
      }
    },
  });
}

export function useUpdateEventMutation() {
  const qc = useQueryClient();
  const userId = useAppStore((s) => s.userId);

  return useMutation({
    mutationFn: (
      payload: Parameters<typeof utsavApi.updateEventTemplate>[0],
    ) =>
      utsavApi.updateEventTemplate({
        ...payload,
        userId: payload.userId ?? userId,
      }),
    onSuccess: (updatedTemplates) => {
      qc.setQueryData(
        [...queryKeys.eventTemplates, userId ?? 'anon'],
        updatedTemplates,
      );
      qc.invalidateQueries({ queryKey: queryKeys.eventTemplates });
    },
  });
}

export function useDeleteEventMutation() {
  const qc = useQueryClient();
  const userId = useAppStore((s) => s.userId);
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const eventTemplateKey = useAppStore((s) => s.eventTemplateKey);
  const setActiveEventContext = useAppStore((s) => s.setActiveEventContext);

  return useMutation({
    mutationFn: utsavApi.deleteEvent,
    onSuccess: ({ deletedKey, fallbackKey, eventTemplates }) => {
      if (eventTemplates && typeof eventTemplates === 'object') {
        qc.setQueryData(
          [...queryKeys.eventTemplates, userId ?? 'anon'],
          eventTemplates,
        );
      }
      qc.invalidateQueries({ queryKey: queryKeys.eventTemplates });
      qc.invalidateQueries({ queryKey: queryKeys.subEvents });
      qc.invalidateQueries({ queryKey: queryKeys.userEventMappings });
      qc.invalidateQueries({ queryKey: queryKeys.userEventScreenMappings });
      qc.invalidateQueries({ queryKey: queryKeys.invitedEvents });

      if (
        deletedKey &&
        (selectedEventId === deletedKey || eventTemplateKey === deletedKey)
      ) {
        setActiveEventContext({
          eventTemplateKey: fallbackKey || '',
          eventId: fallbackKey || null,
          role: fallbackKey ? 'HOST' : null,
        });
      }
    },
  });
}

export function useAddSubEventMutation() {
  const qc = useQueryClient();
  const userId = useAppStore((s) => s.userId);

  return useMutation({
    mutationFn: utsavApi.addSubEvent,
    onSuccess: ({ eventTemplates, households }) => {
      if (Object.keys(eventTemplates).length > 0) {
        qc.setQueryData(
          [...queryKeys.eventTemplates, userId ?? 'anon'],
          eventTemplates,
        );
      }
      qc.invalidateQueries({ queryKey: queryKeys.eventTemplates });
      qc.invalidateQueries({ queryKey: queryKeys.subEvents });
      if (Array.isArray(households) && households.length > 0) {
        qc.setQueryData(queryKeys.households, households);
      }
    },
  });
}

export function useUpdateSubEventMutation() {
  const qc = useQueryClient();
  const userId = useAppStore((s) => s.userId);

  return useMutation({
    mutationFn: utsavApi.updateSubEvent,
    onSuccess: ({ eventTemplates }) => {
      if (Object.keys(eventTemplates).length > 0) {
        qc.setQueryData(
          [...queryKeys.eventTemplates, userId ?? 'anon'],
          eventTemplates,
        );
      }
      qc.invalidateQueries({ queryKey: queryKeys.eventTemplates });
    },
  });
}

export function useDeleteSubEventMutation() {
  const qc = useQueryClient();
  const userId = useAppStore((s) => s.userId);

  return useMutation({
    mutationFn: utsavApi.deleteSubEvent,
    onSuccess: ({ eventTemplates, households }) => {
      if (Object.keys(eventTemplates).length > 0) {
        qc.setQueryData(
          [...queryKeys.eventTemplates, userId ?? 'anon'],
          eventTemplates,
        );
      }
      qc.invalidateQueries({ queryKey: queryKeys.eventTemplates });
      qc.invalidateQueries({ queryKey: queryKeys.subEvents });
      if (Array.isArray(households) && households.length > 0) {
        qc.setQueryData(queryKeys.households, households);
      }
    },
  });
}
