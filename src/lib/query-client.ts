import { MutationCache, QueryClient } from '@tanstack/react-query';

import { handleError } from '@/utils/error-handler';

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.skipGlobalError) return;
      handleError(error, {
        context: mutation.options.mutationKey?.join(':') || 'Mutation',
        clearTokenOn401: true,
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
  eventTemplates: ['eventTemplates'] as const,
  households: ['households'] as const,
  pickupTrips: ['pickupTrips'] as const,
  vehicles: ['vehicles'] as const,
  rooms: ['rooms'] as const,
  vendors: ['vendors'] as const,
};
