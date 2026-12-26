import { authApi } from '@/services/api/auth.api';
import { eventAccessApi } from '@/services/api/event-access.api';
import { eventTypesApi } from '@/services/api/event-types.api';
import { eventsApi } from '@/services/api/events.api';
import { subEventsApi } from '@/services/api/sub-events.api';
import type { UtsavApiService } from '@/services/api-types';

export const httpUtsavApi: UtsavApiService = {
  ...authApi,
  ...eventTypesApi,
  ...subEventsApi,
  ...eventAccessApi,
  ...eventsApi,
};

