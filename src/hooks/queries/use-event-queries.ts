import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { INITIAL_EVENT_TEMPLATES } from '@/data/event-templates';
import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type { EventListItem } from '@/types/models';

export function useEventTemplatesQuery() {
  return useQuery({
    queryKey: queryKeys.eventTemplates,
    queryFn: utsavApi.fetchEventTemplates,
    initialData: INITIAL_EVENT_TEMPLATES,
  });
}

export function useActiveEvent() {
  const qc = useQueryClient();
  const { data: eventTemplates = INITIAL_EVENT_TEMPLATES } =
    useEventTemplatesQuery();
  const eventTemplateKey = useAppStore((s) => s.eventTemplateKey);
  const setEventTemplateKey = useAppStore((s) => s.setEventTemplateKey);
  const setCatererDate = useAppStore((s) => s.setCatererDate);
  const setCatererMeal = useAppStore((s) => s.setCatererMeal);
  const showToast = useAppStore((s) => s.showToast);

  const eventKeys = Object.keys(eventTemplates);
  const resolvedKey = eventTemplates[eventTemplateKey]
    ? eventTemplateKey
    : eventKeys[0];
  const activeTemplate = eventTemplates[resolvedKey];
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

  return useMutation({
    mutationFn: utsavApi.createEvents,
    onSuccess: ({ eventTemplates, households }) => {
      qc.setQueryData(queryKeys.eventTemplates, eventTemplates);
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useUpdateEventMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updateEventTemplate,
    onSuccess: (updatedTemplates) => {
      qc.setQueryData(queryKeys.eventTemplates, updatedTemplates);
    },
  });
}

export function useDeleteEventMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.deleteEvent,
    onSuccess: ({ eventTemplates }) => {
      qc.setQueryData(queryKeys.eventTemplates, eventTemplates);
    },
  });
}

export function useAddSubEventMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.addSubEvent,
    onSuccess: ({ eventTemplates, households }) => {
      qc.setQueryData(queryKeys.eventTemplates, eventTemplates);
      qc.setQueryData(queryKeys.households, households);
    },
  });
}

export function useUpdateSubEventMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updateSubEvent,
    onSuccess: ({ eventTemplates }) => {
      qc.setQueryData(queryKeys.eventTemplates, eventTemplates);
    },
  });
}

export function useDeleteSubEventMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.deleteSubEvent,
    onSuccess: ({ eventTemplates, households }) => {
      qc.setQueryData(queryKeys.eventTemplates, eventTemplates);
      qc.setQueryData(queryKeys.households, households);
    },
  });
}
