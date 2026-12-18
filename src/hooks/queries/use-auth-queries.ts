import { useMutation, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query-client';
import { setAuthToken, utsavApi } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';

export function useRolesQuery() {
  return useQuery({
    queryKey: queryKeys.roles,
    queryFn: utsavApi.fetchRoles,
  });
}

export function useSendOtpMutation() {
  return useMutation({
    mutationFn: utsavApi.sendOtp,
    meta: { skipGlobalError: true },
  });
}

export function useVerifyOtpMutation() {
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  return useMutation({
    mutationFn: utsavApi.verifyOtp,
    meta: { skipGlobalError: true },
    onSuccess: (res, variables) => {
      if (variables.purpose === 'LOGIN') {
        if (res.token) setAuthToken(res.token);
        setCurrentUser(res.user);
      }
    },
  });
}

export function useLoginPasswordMutation() {
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  return useMutation({
    mutationFn: utsavApi.loginWithPassword,
    meta: { skipGlobalError: true },
    onSuccess: (res) => {
      if (res.token) setAuthToken(res.token);
      setCurrentUser(res.user);
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: utsavApi.registerUser,
    meta: { skipGlobalError: true },
  });
}
