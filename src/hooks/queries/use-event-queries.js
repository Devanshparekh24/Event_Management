import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { INITIAL_EVENT_TEMPLATES } from '@/data/event-templates';
import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';

export function useEventTemplatesQuery() {
  return useQuery({
    queryKey: queryKeys.eventTemplates,
    queryFn: utsavApi.fetchEventTemplates,
    initialData: INITIAL_EVENT_TEMPLATES,
  });
}

export function useActiveEvent() {
  const { data: eventTemplates = INITIAL_EVENT_TEMPLATES } =
    useEventTemplatesQuery();
  const eventTemplateKey = useAppStore((s) => s.eventTemplateKey);
  const setEventTemplateKey = useAppStore((s) => s.setEventTemplateKey);
  const setCatererDate = useAppStore((s) => s.setCatererDate);
  const setCatererMeal = useAppStore((s) => s.setCatererMeal);
  const showToast = useAppStore((s) => s.showToast);

  const activeTemplate = eventTemplates[eventTemplateKey];

  const switchTemplate = (key) => {
    const tpl = eventTemplates[key];
    if (!tpl) return;
    setEventTemplateKey(key);
    if (tpl.subEvents.length > 0) {
      setCatererDate(tpl.subEvents[0].date);
      setCatererMeal(tpl.subEvents[0].meals[0] || 'Dinner');
    }
    showToast(`Switched event to ${tpl.title}`);
  };

  return {
    eventTemplates,
    eventTemplateKey,
    activeTemplate,
    switchTemplate,
  };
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
