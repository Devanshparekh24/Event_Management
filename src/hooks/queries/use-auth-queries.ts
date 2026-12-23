import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import { utsavApi } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';

export function useRolesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.roles,
    queryFn: utsavApi.fetchRoles,
    enabled,
    retry: false,
  });
}

export function useSendOtpMutation() {
  return useMutation({
    mutationFn: utsavApi.sendOtp,
    meta: { skipGlobalError: true },
  });
}

export function useVerifyOtpMutation() {
  const setSession = useAppStore((s) => s.setSession);

  return useMutation({
    mutationFn: utsavApi.verifyOtp,
    meta: { skipGlobalError: true },
    onSuccess: (res, variables) => {
      if (variables.purpose === 'LOGIN') {
        setSession({ token: res.token, user: res.user });
      }
    },
  });
}

export function useLoginPasswordMutation() {
  const setSession = useAppStore((s) => s.setSession);

  return useMutation({
    mutationFn: utsavApi.loginWithPassword,
    meta: { skipGlobalError: true },
    onSuccess: (res) => {
      setSession({ token: res.token, user: res.user });
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: utsavApi.registerUser,
    meta: { skipGlobalError: true },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const logout = useAppStore((s) => s.logout);
  const showToast = useAppStore((s) => s.showToast);

  return () => {
    logout();
    qc.clear();
    showToast('Signed out cleanly.');
  };
}
