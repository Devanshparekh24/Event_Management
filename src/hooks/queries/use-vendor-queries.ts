import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import { useAppStore } from '@/store/use-app-store';
import type { VendorItem } from '@/types/models';

const EMPTY_VENDORS: VendorItem[] = [];

export function useVendorsQuery() {
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  return useQuery({
    queryKey: [...queryKeys.vendors, selectedEventId ?? 'global'],
    queryFn: async () => EMPTY_VENDORS,
  });
}

export function useToggleVendorTaskMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const showToast = useAppStore((s) => s.showToast);

  return useMutation({
    mutationFn: async (vendorId: string) => {
      const key = [...queryKeys.vendors, selectedEventId ?? 'global'];
      const current = qc.getQueryData<VendorItem[]>(key) ?? EMPTY_VENDORS;
      return current.map((v) =>
        v.id === vendorId ? { ...v, done: !v.done } : v,
      );
    },
    onSuccess: (vendors, vendorId) => {
      qc.setQueryData(
        [...queryKeys.vendors, selectedEventId ?? 'global'],
        vendors,
      );
      const v = vendors.find((item) => item.id === vendorId);
      if (v) {
        showToast(
          v.done
            ? `${v.name}: Photo proof verified!`
            : `${v.name}: Reopened task`,
        );
      }
    },
  });
}

export function useAddVendorMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async (payload: {
      category: string;
      services?: string[];
      name: string;
      contact?: string;
      phone?: string;
      city?: string;
      quote: number;
    }) => {
      const key = [...queryKeys.vendors, selectedEventId ?? 'global'];
      const current = qc.getQueryData<VendorItem[]>(key) ?? EMPTY_VENDORS;
      const created: VendorItem = {
        id: `ven-${Date.now()}`,
        category: payload.category,
        services: payload.services ?? [payload.category],
        name: payload.name,
        contact: payload.contact ?? '',
        phone: payload.phone ?? '',
        city: payload.city ?? '',
        scope: '',
        quote: payload.quote,
        paid: 0,
        task: '',
        due: '',
        done: false,
      };
      return {
        created,
        vendors: [...current, created],
      };
    },
    onSuccess: ({ vendors }) => {
      qc.setQueryData(
        [...queryKeys.vendors, selectedEventId ?? 'global'],
        vendors,
      );
    },
  });
}

export function useUpdateVendorMutation() {
  const qc = useQueryClient();
  const selectedEventId = useAppStore((s) => s.selectedEventId);

  return useMutation({
    mutationFn: async ({
      vendorId,
      ...updates
    }: {
      vendorId: string;
      name: string;
      contact: string;
      phone: string;
      city: string;
      quote: number;
      services: string[];
    }) => {
      const key = [...queryKeys.vendors, selectedEventId ?? 'global'];
      const current = qc.getQueryData<VendorItem[]>(key) ?? EMPTY_VENDORS;
      return current.map((v) =>
        v.id === vendorId ? { ...v, ...updates } : v,
      );
    },
    onSuccess: (vendors) => {
      qc.setQueryData(
        [...queryKeys.vendors, selectedEventId ?? 'global'],
        vendors,
      );
    },
  });
}
