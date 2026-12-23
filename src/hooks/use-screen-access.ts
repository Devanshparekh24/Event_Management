import { useAppStore } from '@/store/use-app-store';
import type {
  AppScreenCode,
  RoleKind,
  ScreenAccessRights,
} from '@/types/models';

const FULL_RIGHTS: ScreenAccessRights = {
  isView: true,
  isAdd: true,
  isEdit: true,
  isDelete: true,
  isSpecial: true,
};

const READ_ONLY_RIGHTS: ScreenAccessRights = {
  isView: true,
  isAdd: false,
  isEdit: false,
  isDelete: false,
  isSpecial: false,
};

const NO_RIGHTS: ScreenAccessRights = {
  isView: false,
  isAdd: false,
  isEdit: false,
  isDelete: false,
  isSpecial: false,
};

function getDefaultRightsForRole(
  role: RoleKind | null | undefined,
  screenCode?: AppScreenCode,
): ScreenAccessRights {
  if (!role || role === 'HOST') {
    return FULL_RIGHTS;
  }

  if (role === 'GUEST') {
    if (
      screenCode === 'EVENT_MASTER' ||
      screenCode === 'GUEST_CONCIERGE' ||
      screenCode === 'GUEST_RSVP' ||
      screenCode === 'GUEST_DOCUMENTS'
    ) {
      return {
        isView: true,
        isAdd: true,
        isEdit: true,
        isDelete: false,
        isSpecial: false,
      };
    }
    return NO_RIGHTS;
  }

  if (role === 'VENDOR') {
    if (
      screenCode === 'EVENT_MASTER' ||
      screenCode === 'VENDOR_PORTAL' ||
      screenCode === 'OPERATIONS' ||
      screenCode === 'CATERER' ||
      screenCode === 'VENDORS'
    ) {
      return {
        isView: true,
        isAdd: true,
        isEdit: true,
        isDelete: false,
        isSpecial: false,
      };
    }
    return READ_ONLY_RIGHTS;
  }

  return FULL_RIGHTS;
}

/**
 * Resolves the active role & screen permissions for the selected event.
 */
export function useScreenAccess(screenCode?: AppScreenCode) {
  const activeEventRole = useAppStore((s) => s.activeEventRole);
  const activeEventRoleId = useAppStore((s) => s.activeEventRoleId);
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const activeEventRights = useAppStore((s) => s.activeEventRights);
  const currentUserRole = useAppStore((s) => s.currentUser.role);

  const resolvedRole: RoleKind = activeEventRole ?? currentUserRole ?? 'HOST';
  const explicitRights = screenCode ? activeEventRights[screenCode] : undefined;
  const rights =
    explicitRights ?? getDefaultRightsForRole(resolvedRole, screenCode);

  return {
    ...rights,
    role: resolvedRole,
    roleId: activeEventRoleId,
    selectedEventId,
    assignedRoles: [resolvedRole] as RoleKind[],
    hasRole: (role: RoleKind) => resolvedRole === role,
  };
}
