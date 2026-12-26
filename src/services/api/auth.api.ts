import {
  apiClient,
  clearAuthToken,
  setAuthToken,
} from '@/services/api-client';
import {
  mapRoleTypeToKind,
  pickString,
  resolveRoleKindFromUnknown,
  unwrapRecord,
} from '@/services/api/shared';
import type {
  AuthSessionResponse,
  SendOtpResponse,
  UtsavApiService,
} from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import type { RoleMasterItem, UserSession } from '@/types/models';

function normalizeAuthSession(
  raw: unknown,
  fallbackMobile: string,
): AuthSessionResponse {
  const root =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const userObj =
    root.user && typeof root.user === 'object'
      ? (root.user as Record<string, unknown>)
      : root;
  const tokensObj =
    root.tokens && typeof root.tokens === 'object'
      ? (root.tokens as Record<string, unknown>)
      : null;

  const token = String(
    root.token ??
      root.accessToken ??
      root.access_token ??
      root.jwt ??
      tokensObj?.accessToken ??
      tokensObj?.access_token ??
      tokensObj?.token ??
      '',
  );
  const role = resolveRoleKindFromUnknown(
    root.role ??
      userObj.role ??
      userObj.ROLE_TYPE ??
      userObj.roleType ??
      root.roleType ??
      root.ROLE_TYPE,
    userObj.ROLE_ID ?? userObj.roleId ?? userObj.role_id ?? root.roleId,
  );

  const rawUserId =
    userObj.USER_ID ??
    userObj.user_id ??
    userObj.userId ??
    userObj.id ??
    root.USER_ID ??
    root.user_id ??
    root.userId;
  const resolvedUserId =
    rawUserId !== undefined &&
    rawUserId !== null &&
    String(rawUserId).trim() !== ''
      ? String(rawUserId).trim()
      : undefined;
  const resolvedMobile = String(
    userObj.MOBILE ?? userObj.mobile ?? userObj.phone ?? fallbackMobile,
  );

  const user: UserSession = {
    userId: resolvedUserId,
    name: String(userObj.NAME ?? userObj.name ?? userObj.fullName ?? ''),
    mobile: resolvedMobile,
    phone: resolvedMobile,
    email:
      typeof (userObj.MAIL ?? userObj.mail ?? userObj.email) === 'string'
        ? String(userObj.MAIL ?? userObj.mail ?? userObj.email)
        : undefined,
    city: String(userObj.CITY ?? userObj.city ?? ''),
    role,
    verified: Boolean(
      userObj.verified ?? userObj.IS_ACTIVE ?? userObj.isActive ?? true,
    ),
  };

  return { token, user };
}

function normalizeRoleRecord(raw: unknown, index: number): RoleMasterItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const rawId = row.ROLE_ID ?? row.role_id ?? row.roleId ?? row.id ?? index + 1;
  const rawType =
    row.ROLE_TYPE ?? row.role_type ?? row.roleType ?? row.name ?? '';
  const roleType = String(rawType).trim();
  if (!roleType) return null;

  const rawActive = row.IS_ACTIVE ?? row.is_active ?? row.isActive ?? true;
  const isActive =
    typeof rawActive === 'boolean'
      ? rawActive
      : rawActive === 1 || rawActive === '1' || rawActive === 'true';

  return {
    roleId: Number(rawId) || index + 1,
    roleType,
    isActive,
    roleKind: mapRoleTypeToKind(roleType),
  };
}

function decodeJwtPayloadDev(token: string): Record<string, unknown> | null {
  try {
    const part = token.split('.')[1];
    if (!part || typeof globalThis.atob !== 'function') return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    return JSON.parse(globalThis.atob(padded)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export const authApi: Pick<
  UtsavApiService,
  | 'fetchRoles'
  | 'fetchUserById'
  | 'sendOtp'
  | 'verifyOtp'
  | 'loginWithPassword'
  | 'registerUser'
> = {
  fetchUserById: async (userId) => {
    const raw = await apiClient.get<unknown>(ENDPOINTS.users.byId(userId));
    const row = unwrapRecord(raw);
    if (!row || Object.keys(row).length === 0) return null;

    const rawId = pickString(row, 'USER_ID', 'user_id', 'userId', 'id');
    const numericId = Number(rawId);

    return {
      userId:
        Number.isFinite(numericId) && numericId > 0 ? numericId : undefined,
      name: pickString(row, 'NAME', 'name', 'fullName'),
      phone: pickString(row, 'MOBILE', 'mobile', 'phone'),
      email: pickString(row, 'MAIL', 'mail', 'EMAIL', 'email') || undefined,
      city: pickString(row, 'CITY', 'city'),
      role: 'HOST',
      verified: true,
    };
  },
  fetchRoles: async () => {
    const res = await apiClient.get<unknown>(ENDPOINTS.roles.list);
    const list = Array.isArray(res)
      ? res
      : res && typeof res === 'object'
        ? ((res as Record<string, unknown>).roles ??
          (res as Record<string, unknown>).rows ??
          (res as Record<string, unknown>).items ??
          [])
        : [];

    if (!Array.isArray(list)) return [];
    return list
      .map((item, idx) => normalizeRoleRecord(item, idx))
      .filter((item): item is RoleMasterItem => item !== null && item.isActive);
  },

  sendOtp: (payload) =>
    apiClient.post<SendOtpResponse>(ENDPOINTS.auth.sendOtp, payload),

  verifyOtp: async (payload) => {
    const res = await apiClient.post<AuthSessionResponse>(
      ENDPOINTS.auth.verifyOtp,
      payload,
    );
    if (payload.purpose === 'LOGIN' && res.token) setAuthToken(res.token);
    return res;
  },

  loginWithPassword: async (payload) => {
    clearAuthToken();
    const cleanMobile =
      payload.mobile.replace(/\D/g, '') || payload.mobile.trim();
    const res = await apiClient.post<unknown>(ENDPOINTS.auth.login, {
      mobile: cleanMobile,
      password: payload.password,
    });
    const session = normalizeAuthSession(res, cleanMobile);
    if (session.token) {
      setAuthToken(session.token);
      if (__DEV__) {
        const claims = decodeJwtPayloadDev(session.token);
        if (claims) {
          console.log('[Login] JWT claims:', {
            sub: claims.sub,
            role: claims.role ?? claims.role_id ?? claims.roleId,
            exp: claims.exp,
          });
        }
      }
    } else if (__DEV__) {
      console.warn(
        '[Login] Response did not include a recognized token field:',
        res,
      );
    }
    return session;
  },

  registerUser: async (payload) => {
    const cleanMobile =
      payload.mobile.replace(/\D/g, '') || payload.mobile.trim();

    const trimmedEmail = payload.email?.trim();
    const userRes = await apiClient.post<unknown>(ENDPOINTS.auth.register, {
      name: payload.fullName.trim(),
      mobile: cleanMobile,
      password: payload.password,
      ...(trimmedEmail ? { email: trimmedEmail } : {}),
      dob: payload.dob.trim(),
      city: payload.city.trim(),
    });

    const root =
      userRes && typeof userRes === 'object'
        ? (userRes as Record<string, unknown>)
        : {};
    const nestedUser =
      root.user && typeof root.user === 'object'
        ? (root.user as Record<string, unknown>)
        : root;

    const rawUserId = nestedUser.user_id ?? nestedUser.id;
    const createdUserId = Number(rawUserId);

    const user: UserSession = {
      userId:
        Number.isFinite(createdUserId) && createdUserId > 0
          ? createdUserId
          : undefined,
      name: String(nestedUser.name || payload.fullName.trim()),
      phone: String(nestedUser.mobile || cleanMobile),
      email:
        typeof nestedUser.email === 'string'
          ? nestedUser.email
          : trimmedEmail || undefined,
      city: String(nestedUser.city || payload.city.trim()),
      role: 'HOST',
      verified: false,
    };

    const otpPreview =
      typeof root.otpPreview === 'string' ? root.otpPreview : undefined;

    return {
      otpPreview,
      expiresInSec: Number(root.expiresInSec) || 30,
      user,
    };
  },
};

