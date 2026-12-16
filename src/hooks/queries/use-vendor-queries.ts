import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { INITIAL_VENDORS } from '@/data/mock-vendors';
import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';

export function useVendorsQuery() {
  return useQuery({
    queryKey: queryKeys.vendors,
    queryFn: utsavApi.fetchVendors,
    initialData: INITIAL_VENDORS,
  });
}

export function useToggleVendorTaskMutation() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  return useMutation({
    mutationFn: utsavApi.toggleVendorTask,
    onSuccess: (vendors, vendorId) => {
      qc.setQueryData(queryKeys.vendors, vendors);
      const v = vendors.find((item) => item.id === vendorId);
      if (v) {
        showToast(
          v.done ? `${v.name}: Photo proof verified!` : `${v.name}: Reopened task`,
        );
      }
    },
  });
}

export function useAddVendorMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.addVendor,
    onSuccess: ({ vendors }) => {
      qc.setQueryData(queryKeys.vendors, vendors);
    },
  });
}

export function useUpdateVendorMutation() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: utsavApi.updateVendor,
    onSuccess: (vendors) => {
      qc.setQueryData(queryKeys.vendors, vendors);
    },
  });
}
