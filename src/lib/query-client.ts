import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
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
  eventTemplates: ['eventTemplates'] as const,
  households: ['households'] as const,
  pickupTrips: ['pickupTrips'] as const,
  vehicles: ['vehicles'] as const,
  rooms: ['rooms'] as const,
  vendors: ['vendors'] as const,
};
