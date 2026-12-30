import { MutationCache, QueryClient } from '@tanstack/react-query';

import { handleError } from '@/utils/error-handler';

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.skipGlobalError) return;
      handleError(error, {
        context: mutation.options.mutationKey?.join(':') || 'Mutation',
        clearTokenOn401: true,
        showAlert: false,
      });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryKeys = {
  roles: ['roles'] as const,
  userById: (userId: string | number) => ['user', String(userId)] as const,
  eventTypes: ['eventTypes'] as const,
  subEvents: ['subEvents'] as const,
  userEventRoleMappings: ['userEventRoleMappings'] as const,
  userEventMappings: ['userEventMappings'] as const,
  userEventScreenMappings: ['userEventScreenMappings'] as const,
  screens: ['screens'] as const,
  roleScreenAccess: ['roleScreenAccess'] as const,
  eventTemplates: ['eventTemplates'] as const,
  invitedEvents: ['invitedEvents'] as const,
  households: ['households'] as const,
  pickupTrips: ['pickupTrips'] as const,
  vehicles: ['vehicles'] as const,
  rooms: ['rooms'] as const,
  vendors: ['vendors'] as const,
  inviteGroupTypes: ['inviteGroupTypes'] as const,
  guestGroups: ['guestGroups'] as const,
};
