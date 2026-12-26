import { ApiError, apiClient } from '@/services/api-client';
import { extractArray, pick, pickString, toBooleanFlag } from '@/services/api/shared';
import type { UtsavApiService } from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import type { EventTypeMasterItem } from '@/types/models';

export const eventTypesApi: Pick<UtsavApiService, 'fetchEventTypes'> = {
  fetchEventTypes: async () => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.eventTypes.list);
      const rows = extractArray(res, [
        'eventTypes',
        'event_types',
        'rows',
        'items',
        'data',
        'result',
        'list',
      ]);

      return rows
        .map((row, idx): EventTypeMasterItem | null => {
          const eventTypeName = pickString(
            row,
            'EVENT_TYPE_NAME',
            'event_type_name',
            'eventTypeName',
            'name',
          );
          if (!eventTypeName) return null;

          const parsedId = Number(
            pick(row, 'EVENT_TYPE_ID', 'event_type_id', 'eventTypeId', 'id'),
          );
          const eventTypeId =
            Number.isFinite(parsedId) && parsedId > 0 ? parsedId : idx + 1;
          const isActive = toBooleanFlag(
            pick(row, 'IS_ACTIVE'),
            true,
          );

          return {
            eventTypeId,
            eventTypeName,
            typeKey: eventTypeName.toUpperCase().replace(/\s+/g, '_'),
            isActive,
          };
        })
        .filter(
          (item): item is EventTypeMasterItem => item !== null && item.isActive,
        );
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      throw err;
    }
  },
};

