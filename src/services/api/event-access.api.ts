import { ApiError, apiClient } from '@/services/api-client';
import {
  extractArray,
  pick,
  pickString,
  resolveRoleKindFromUnknown,
  toBooleanFlag,
  unwrapRecord,
} from '@/services/api/shared';
import type {
  CreateUserEventMappingPayload,
  CreateUserEventRoleMappingPayload,
  UtsavApiService,
} from '@/services/api-types';
import { ENDPOINTS } from '@/services/endpoints';
import type {
  RoleScreenAccessItem,
  ScreenMasterItem,
  UserEventMappingItem,
  UserEventRoleMappingItem,
  UserEventScreenMappingItem,
} from '@/types/models';

export const eventAccessApi: Pick<
  UtsavApiService,
  | 'fetchUserEventRoleMappings'
  | 'createUserEventRoleMapping'
  | 'fetchUserEventMappings'
  | 'createUserEventMapping'
  | 'fetchUserEventScreenMappings'
  | 'fetchScreens'
  | 'fetchRoleScreenAccess'
> = {
  fetchUserEventRoleMappings: async (userId) => {
    try {
      const res = await apiClient.get<unknown>(
        ENDPOINTS.userEventRoleMappings.list,
      );
      const rows = extractArray(res, ['mappings', 'rows', 'items', 'data']);

      return rows
        .map((row): UserEventRoleMappingItem | null => {
          const eventId = pick<string | number>(row, 'EVENT_ID', 'event_id', 'eventId');
          const roleId = pick<string | number>(row, 'ROLE_ID', 'role_id', 'roleId');
          if (eventId === undefined || roleId === undefined) return null;

          const rowUserId = pick<string | number>(row, 'USER_ID', 'user_id', 'userId') ?? '';
          const roleType = pickString(row, 'ROLE_TYPE', 'role_type', 'roleType');
          const isActive = toBooleanFlag(
            pick(row, 'IS_ACTIVE', 'is_active', 'isActive'),
            true,
          );

          return {
            userRoleId: pick<string | number>(row, 'USER_ROLE_ID', 'user_role_id', 'id'),
            userId: rowUserId,
            eventId,
            roleId,
            roleType: roleType || undefined,
            roleKind: resolveRoleKindFromUnknown(roleType, roleId),
            isActive,
          };
        })
        .filter((item): item is UserEventRoleMappingItem => {
          if (!item || !item.isActive) return false;
          if (userId && item.userId !== '' && String(item.userId) !== String(userId)) {
            return false;
          }
          return true;
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },

  createUserEventRoleMapping: async (
    payload: CreateUserEventRoleMappingPayload,
  ) => {
    const res = await apiClient.post<unknown>(
      ENDPOINTS.userEventRoleMappings.list,
      {
        USER_ID: payload.userId,
        ROLE_ID: payload.roleId,
        EVENT_ID: payload.eventId,
      },
    );
    const row = unwrapRecord(res);
    const roleId = pick<string | number>(row, 'ROLE_ID', 'roleId') ?? payload.roleId;

    return {
      userRoleId: pick<string | number>(row, 'USER_ROLE_ID', 'id'),
      userId: pick<string | number>(row, 'USER_ID') ?? payload.userId,
      eventId: pick<string | number>(row, 'EVENT_ID') ?? payload.eventId,
      roleId,
      roleKind: resolveRoleKindFromUnknown(row.ROLE_TYPE, roleId),
      isActive: Boolean(row.IS_ACTIVE ?? true),
    };
  },

  fetchUserEventMappings: async (userId) => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.userEventMapping.list);
      const rows = extractArray(res, [
        'user_event_mapping',
        'mappings',
        'rows',
        'items',
        'data',
      ]);

      return rows
        .map((row): UserEventMappingItem | null => {
          const eventId = pick<string | number>(row, 'EVENT_ID');
          const rowUserId = pick<string | number>(row, 'USER_ID');
          if (eventId === undefined || rowUserId === undefined) return null;

          return {
            userEventId: pick<string | number>(row, 'USER_EVENT_ID'),
            userId: rowUserId,
            eventId,
            createdAt: pickString(row, 'CREATED_AT') || undefined,
            updatedAt: pickString(row, 'UPDATED_AT') || undefined,
          };
        })
        .filter((item): item is UserEventMappingItem => {
          if (!item) return false;
          if (userId && String(item.userId) !== String(userId)) return false;
          return true;
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },

  createUserEventMapping: async (payload: CreateUserEventMappingPayload) => {
    const res = await apiClient.post<unknown>(ENDPOINTS.userEventMapping.list, {
      USER_ID: payload.USER_ID,
      EVENT_ID: payload.EVENT_ID,
    });
    const row = unwrapRecord(res);

    return {
      userEventId: pick<string | number>(row, 'USER_EVENT_ID'),
      userId: pick<string | number>(row, 'USER_ID') ?? payload.USER_ID,
      eventId: pick<string | number>(row, 'EVENT_ID') ?? payload.EVENT_ID,
      createdAt: pickString(row, 'CREATED_AT') || undefined,
      updatedAt: pickString(row, 'UPDATED_AT') || undefined,
    };
  },

  fetchUserEventScreenMappings: async (params) => {
    try {
      const searchParams = new URLSearchParams();
      if (params?.userId !== undefined && params.userId !== null && params.userId !== '') {
        searchParams.set('USER_ID', String(params.userId));
      }
      if (params?.eventId !== undefined && params.eventId !== null && params.eventId !== '') {
        searchParams.set('EVENT_ID', String(params.eventId));
      }
      const query = searchParams.toString();
      const url = query
        ? `${ENDPOINTS.userEventScreenMappings.list}?${query}`
        : ENDPOINTS.userEventScreenMappings.list;
      const res = await apiClient.get<unknown>(url);
      const rows = extractArray(res, [
        'userEventScreenMappings',
        'user_event_screen_mapping',
        'mappings',
        'rows',
        'items',
        'data',
      ]);

      return rows
        .map((row): UserEventScreenMappingItem | null => {
          const rowUserId = pick<string | number>(
            row,
            'USER_ID',
            'user_id',
            'userId',
          );
          const rowEventId = pick<string | number>(
            row,
            'EVENT_ID',
            'event_id',
            'eventId',
          );
          if (rowUserId === undefined || rowEventId === undefined) return null;

          const rawScreenId = pick<string | number | null>(
            row,
            'SCREEN_ID',
            'screen_id',
            'screenId',
          );
          const parsedScreenId =
            rawScreenId !== undefined && rawScreenId !== null && rawScreenId !== ''
              ? Number(rawScreenId)
              : null;

          return {
            userEventScreenId: pick<string | number>(
              row,
              'USER_EVENT_SCREEN_ID',
              'user_event_screen_id',
              'id',
            ),
            userId: rowUserId,
            eventId: rowEventId,
            screenId:
              parsedScreenId !== null && Number.isFinite(parsedScreenId)
                ? parsedScreenId
                : null,
            isView: toBooleanFlag(
              pick(row, 'IS_VIEW', 'is_view', 'isView'),
              false,
            ),
            isAdd: toBooleanFlag(pick(row, 'IS_ADD', 'is_add', 'isAdd'), false),
            isEdit: toBooleanFlag(
              pick(row, 'IS_EDIT', 'is_edit', 'isEdit'),
              false,
            ),
            isDelete: toBooleanFlag(
              pick(row, 'IS_DELETE', 'is_delete', 'isDelete'),
              false,
            ),
            isSpecial: toBooleanFlag(
              pick(row, 'IS_SPECIAL', 'is_special', 'isSpecial'),
              false,
            ),
            createdAt:
              pickString(row, 'CREATED_AT', 'created_at', 'createdAt') ||
              undefined,
            updatedAt:
              pickString(row, 'UPDATED_AT', 'updated_at', 'updatedAt') ||
              undefined,
          };
        })
        .filter((item): item is UserEventScreenMappingItem => {
          if (!item) return false;
          if (
            params?.userId !== undefined &&
            params.userId !== null &&
            params.userId !== '' &&
            String(item.userId) !== String(params.userId)
          ) {
            return false;
          }
          if (
            params?.eventId !== undefined &&
            params.eventId !== null &&
            params.eventId !== '' &&
            String(item.eventId) !== String(params.eventId)
          ) {
            return false;
          }
          return true;
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },

  fetchScreens: async () => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.screens.list);
      const rows = extractArray(res, ['screens', 'rows', 'items', 'data']);

      return rows
        .map((row): ScreenMasterItem | null => {
          const rawScreenId = pick<string | number>(
            row,
            'SCREEN_ID',
            'screen_id',
            'screenId',
            'id',
          );
          const screenId = Number(rawScreenId);
          if (!Number.isFinite(screenId) || screenId <= 0) return null;

          const screenCode = pickString(
            row,
            'SCREEN_CODE',
            'screen_code',
            'screenCode',
          );
          if (!screenCode) return null;

          const rawParentId = pick<string | number | null>(
            row,
            'PARENT_SCREEN_ID',
            'parent_screen_id',
            'parentScreenId',
          );
          const parentScreenId =
            rawParentId !== undefined && rawParentId !== null && rawParentId !== ''
              ? Number(rawParentId) || null
              : null;

          const routeName = pickString(
            row,
            'ROUTE_NAME',
            'route_name',
            'routeName',
          );

          const iconName = pickString(
            row,
            'ICON_NAME',
            'icon_name',
            'iconName',
          );

          return {
            screenId,
            screenName:
              pickString(row, 'SCREEN_NAME', 'screen_name', 'screenName') ||
              screenCode,
            screenCode: screenCode.toUpperCase(),
            parentScreenId,
            routeName: routeName || null,
            iconName: iconName || null,
            isActive: toBooleanFlag(
              pick(row, 'IS_ACTIVE', 'is_active', 'isActive'),
              true,
            ),
          };
        })
        .filter(
          (item): item is ScreenMasterItem => Boolean(item && item.isActive),
        );
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },

  fetchRoleScreenAccess: async (roleId) => {
    try {
      const res = await apiClient.get<unknown>(ENDPOINTS.roleScreenAccess.list);
      const rows = extractArray(res, [
        'roleScreenAccess',
        'role_screen_access',
        'access',
        'rows',
        'items',
        'data',
      ]);

      return rows
        .map((row): RoleScreenAccessItem | null => {
          const rowRoleId = Number(
            pick<string | number>(row, 'ROLE_ID', 'role_id', 'roleId'),
          );
          const rowScreenId = Number(
            pick<string | number>(row, 'SCREEN_ID', 'screen_id', 'screenId'),
          );
          if (
            !Number.isFinite(rowRoleId) ||
            rowRoleId <= 0 ||
            !Number.isFinite(rowScreenId) ||
            rowScreenId <= 0
          ) {
            return null;
          }

          const rawId = pick<string | number>(row, 'ID', 'id');

          return {
            id: rawId !== undefined ? Number(rawId) || undefined : undefined,
            roleId: rowRoleId,
            screenId: rowScreenId,
            isView: toBooleanFlag(pick(row, 'IS_VIEW', 'is_view', 'isView'), false),
            isAdd: toBooleanFlag(pick(row, 'IS_ADD', 'is_add', 'isAdd'), false),
            isEdit: toBooleanFlag(pick(row, 'IS_EDIT', 'is_edit', 'isEdit'), false),
            isDelete: toBooleanFlag(
              pick(row, 'IS_DELETE', 'is_delete', 'isDelete'),
              false,
            ),
            isSpecial: toBooleanFlag(
              pick(row, 'IS_SPECIAL', 'is_special', 'isSpecial'),
              false,
            ),
            isActive: toBooleanFlag(
              pick(row, 'IS_ACTIVE', 'is_active', 'isActive'),
              true,
            ),
          };
        })
        .filter((item): item is RoleScreenAccessItem => {
          if (!item || !item.isActive) return false;
          if (roleId && String(item.roleId) !== String(roleId)) return false;
          return true;
        });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return [];
      return [];
    }
  },
};

