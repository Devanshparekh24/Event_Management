import { type Href, router } from "expo-router";
import * as LucideIcons from "lucide-react-native";
import {
  BedDouble,
  IdCard,
  LayoutGrid,
  type LucideIcon,
  Ticket,
  Users,
} from "lucide-react-native";
import { useMemo } from "react";
import { ActivityIndicator, View } from "react-native";

import {
  EmptyState,
  HomeMenuGrid,
  ResponsiveGrid,
  ScreenShell,
} from "@/components/common";
import { KpiCard } from "@/components/host/KpiCard";
import {
  useActiveEvent,
  useRoleScreenAccessQuery,
  useScreensQuery,
  useUserEventScreenMappingsQuery,
} from "@/hooks/queries/use-event-queries";
import { useHouseholdsQuery } from "@/hooks/queries/use-guest-queries";
import {
  usePickupTripsQuery,
  useRoomsQuery,
} from "@/hooks/queries/use-operations-queries";
import { useVendorsQuery } from "@/hooks/queries/use-vendor-queries";
import { useAppStore } from "@/store/use-app-store";
import type { ScreenAccessRights, ScreenMasterItem } from "@/types/models";
import { getDashboardMetrics } from "@/utils/metrics";

type BadgeTone = "navy" | "emerald" | "indigo" | "amber" | "gold" | "rose";

interface LiveBadgeMeta {
  badge: string;
  badgeTone: BadgeTone;
}

interface ResolvedScreenNode {
  screen: ScreenMasterItem;
  rights: ScreenAccessRights;
  route: string;
  children: ResolvedScreenNode[];
}

const DEFAULT_ICON_COLOR = "#0d6791";
const DEFAULT_ICON_BG_CLASS = "bg-blue-50 dark:bg-sky-900/60";
const DEFAULT_BADGE_TONE: BadgeTone = "navy";

const ICON_LOOKUP = new Map<string, LucideIcon>();
Object.entries(LucideIcons).forEach(([key, value]) => {
  if (
    key.endsWith("Icon") ||
    key.startsWith("Lucide") ||
    (typeof value !== "function" &&
      (typeof value !== "object" || value === null))
  ) {
    return;
  }
  ICON_LOOKUP.set(key.toLowerCase(), value as LucideIcon);
});

function resolveScreenIcon(iconName?: string | null): LucideIcon {
  if (!iconName) return LayoutGrid;
  const trimmed = iconName.trim();
  if (!trimmed) return LayoutGrid;

  const direct = (LucideIcons as Record<string, unknown>)[trimmed];
  if (
    typeof direct === "function" ||
    (typeof direct === "object" && direct !== null)
  ) {
    return direct as LucideIcon;
  }

  const normalized = trimmed.replace(/[^a-z0-9]/gi, "").toLowerCase();
  return ICON_LOOKUP.get(normalized) ?? LayoutGrid;
}

function getPercentLabel(part: number, total: number): string {
  if (total <= 0) return "0%";
  return `${Math.round((part / total) * 100)}%`;
}

function RightsBasedDashboardScreen() {
  const { activeTemplate } = useActiveEvent();
  const userId = useAppStore((s) => s.userId);
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const activeEventRoleId = useAppStore((s) => s.activeEventRoleId);
  const activeEventRole = useAppStore((s) => s.activeEventRole);
  const currentUserRole = useAppStore((s) => s.currentUser.role);
  const resolvedRole = activeEventRole ?? currentUserRole ?? "HOST";
  const effectiveRoleId = activeEventRoleId ?? activeTemplate.roleId ?? null;
  const effectiveEventId = activeTemplate.eventId ?? null;

  const {
    data: screens = [],
    isLoading: screensLoading,
    isRefetching: screensRefetching,
    refetch: refetchScreens,
  } = useScreensQuery();
  const {
    data: roleScreenAccess = [],
    isLoading: accessLoading,
    isRefetching: accessRefetching,
    refetch: refetchRoleScreenAccess,
  } = useRoleScreenAccessQuery(effectiveRoleId, Boolean(effectiveRoleId));
  const {
    data: userEventScreenMappings = [],
    isLoading: screenMappingsLoading,
    isRefetching: screenMappingsRefetching,
    refetch: refetchUserEventScreenMappings,
  } = useUserEventScreenMappingsQuery(
    effectiveEventId,
    Boolean(userId && effectiveEventId),
  );

  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vendors = [] } = useVendorsQuery();

  const metrics = useMemo(
    () => getDashboardMetrics(households, rooms),
    [households, rooms],
  );

  // Live counts only (presentation enrichment); all titles, routes, icons & access come from backend.
  const liveBadgesByCode = useMemo<Record<string, LiveBadgeMeta>>(
    () => ({
      SUB_EVENTS: {
        badge: `${activeTemplate.subEvents.length}`,
        badgeTone: "navy",
      },
      GUESTS: {
        badge: `${households.length}`,
        badgeTone: "emerald",
      },
      OPERATIONS: {
        badge: `${pickupTrips.length} • ${metrics.allottedRooms}/${metrics.totalRooms}`,
        badgeTone: "indigo",
      },
      CATERER: {
        badge: `${metrics.totalPax} Pax`,
        badgeTone: "amber",
      },
      VENDORS: {
        badge: `${vendors.length}`,
        badgeTone: "gold",
      },
    }),
    [
      activeTemplate.subEvents.length,
      households.length,
      metrics.allottedRooms,
      metrics.totalPax,
      metrics.totalRooms,
      pickupTrips.length,
      vendors.length,
    ],
  );

  // Build effective permissions strictly from backend:
  // EVE_USER_EVENT_SCREEN_MAPPING overrides ROLE_SCREEN_ACCESS per screen.
  const { rightsByCode, rootNodes } = useMemo(() => {
    const activeScreens = screens.filter((s) => s.isActive);
    const userMappingsByScreenId = new Map(
      userEventScreenMappings
        .filter((m) => m.screenId !== null)
        .map((m) => [m.screenId as number, m]),
    );
    const accessByScreenId = new Map(
      roleScreenAccess.filter((a) => a.isActive).map((a) => [a.screenId, a]),
    );

    const byCode: Record<string, ScreenAccessRights> = {};
    const nodeById = new Map<number, ResolvedScreenNode>();

    for (const screen of activeScreens) {
      const screenAccess =
        userMappingsByScreenId.get(screen.screenId) ??
        accessByScreenId.get(screen.screenId);
      if (!screenAccess) continue;

      const rights: ScreenAccessRights = {
        screenId: screen.screenId,
        screenCode: screen.screenCode,
        screenName: screen.screenName,
        parentScreenId: screen.parentScreenId,
        routeName: screen.routeName,
        iconName: screen.iconName,
        isView: screenAccess.isView,
        isAdd: screenAccess.isAdd,
        isEdit: screenAccess.isEdit,
        isDelete: screenAccess.isDelete,
        isSpecial: screenAccess.isSpecial,
      };
      byCode[screen.screenCode] = rights;

      if (!rights.isView) continue;

      nodeById.set(screen.screenId, {
        screen,
        rights,
        route: screen.routeName?.trim() ?? "",
        children: [],
      });
    }

    const roots: ResolvedScreenNode[] = [];
    nodeById.forEach((node) => {
      const parentId = node.screen.parentScreenId;
      if (parentId && nodeById.has(parentId)) {
        nodeById.get(parentId)!.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return {
      rightsByCode: byCode,
      rootNodes: roots,
    };
  }, [roleScreenAccess, screens, userEventScreenMappings]);

  const getScreenRoute = (code: string): string =>
    rightsByCode[code]?.routeName?.trim() ?? "";

  const canViewScreen = (code: string): boolean =>
    Boolean(rightsByCode[code]?.isView);

  const guestsRoute = getScreenRoute("GUESTS");
  const operationsRoute = getScreenRoute("OPERATIONS");
  const canViewGuests = canViewScreen("GUESTS");
  const canViewOperations = canViewScreen("OPERATIONS");

  const toMenuItem = (node: ResolvedScreenNode) => {
    if (!node.route) return null;
    const badgeMeta = liveBadgesByCode[node.screen.screenCode];

    return {
      key: node.route,
      title: node.screen.screenName,
      subtitle:"",
      badge: badgeMeta?.badge,
      badgeTone: badgeMeta?.badgeTone ?? DEFAULT_BADGE_TONE,
      Icon: resolveScreenIcon(node.screen.iconName),
      iconColor: DEFAULT_ICON_COLOR,
      iconBgClass: DEFAULT_ICON_BG_CLASS,
    };
  };

  const groupedSections = rootNodes
    .filter((node) => node.children.length > 0)
    .map((parent) => ({
      key: String(parent.screen.screenId),
      title: parent.screen.screenName,
      items: parent.children
        .map(toMenuItem)
        .filter((item): item is NonNullable<typeof item> => item !== null),
    }))
    .filter((section) => section.items.length > 0);

  const flatMenuItems = rootNodes
    .filter(
      (node) =>
        node.screen.screenCode !== "HOST_DASHBOARD" &&
        node.children.length === 0,
    )
    .map(toMenuItem)
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const hasAnyMenu = flatMenuItems.length > 0 || groupedSections.length > 0;
  const isInitialLoading =
    screensLoading || accessLoading || screenMappingsLoading;

  const handleRefresh = () => {
    void refetchScreens();
    if (effectiveRoleId) void refetchRoleScreenAccess();
    if (userId && effectiveEventId) void refetchUserEventScreenMappings();
  };

  const navigateTo = (route: string) => {
    if (!route) return;
    router.push(route as Href);
  };

  return (
    <ScreenShell
      badge={`${resolvedRole} • ${activeTemplate.label || "Event"}`}
      subtitle={activeTemplate.dates}
      title={activeTemplate.title}
      refreshing={
        screensRefetching || accessRefetching || screenMappingsRefetching
      }
      onRefresh={handleRefresh}
    >
      {isInitialLoading ? (
        <View className="items-center justify-center py-12">
          <ActivityIndicator size="large" color={DEFAULT_ICON_COLOR} />
        </View>
      ) : (
        <>
          {canViewGuests || canViewOperations ? (
            <ResponsiveGrid phoneColumns={2} tabletColumns={4} gap={10}>
              {canViewGuests ? (
                <KpiCard
                  label="Total Confirmed"
                  value={metrics.totalPax}
                  unit="Pax"
                  subtitle={`${metrics.residingPax} Residing • ${metrics.visitingPax} Local`}
                  icon={<Users color="#1B365D" size={16} />}
                  iconBgClass="bg-navy-50 dark:bg-navy-900/60"
                  onPress={
                    guestsRoute ? () => navigateTo(guestsRoute) : undefined
                  }
                />
              ) : null}
              {canViewOperations ? (
                <KpiCard
                  label="Inbound Tickets"
                  value={`${metrics.ticketsLinked}/${metrics.residingPax}`}
                  unit={getPercentLabel(
                    metrics.ticketsLinked,
                    metrics.residingPax,
                  )}
                  subtitle={`${metrics.returnPendingGroups} Return Pending`}
                  subtitleTone="amber"
                  icon={<Ticket color="#059669" size={16} />}
                  iconBgClass="bg-emerald-50 dark:bg-emerald-500/20"
                  onPress={
                    operationsRoute
                      ? () => navigateTo(operationsRoute)
                      : undefined
                  }
                />
              ) : null}
              {canViewGuests ? (
                <KpiCard
                  label="Verified IDs"
                  value={`${metrics.idsVerifiedPax}/${metrics.residingPax}`}
                  unit="Pax"
                  subtitle={
                    metrics.idsPendingPax > 0
                      ? `${metrics.idsPendingPax} IDs Pending`
                      : "All Residing IDs Verified"
                  }
                  subtitleTone={metrics.idsPendingPax > 0 ? "rose" : "emerald"}
                  icon={<IdCard color="#D97706" size={16} />}
                  iconBgClass="bg-amber-50 dark:bg-amber-500/20"
                  onPress={
                    guestsRoute ? () => navigateTo(guestsRoute) : undefined
                  }
                />
              ) : null}
              {canViewOperations ? (
                <KpiCard
                  label="Rooms Allotted"
                  value={`${metrics.allottedRooms}/${metrics.totalRooms}`}
                  unit="Rooms"
                  subtitle={
                    roomsPublished
                      ? "Published to Guests"
                      : "Draft Mode (Hidden)"
                  }
                  subtitleTone={roomsPublished ? "emerald" : "amber"}
                  icon={<BedDouble color="#4F46E5" size={16} />}
                  iconBgClass="bg-indigo-50 dark:bg-indigo-500/20"
                  onPress={
                    operationsRoute
                      ? () => navigateTo(operationsRoute)
                      : undefined
                  }
                />
              ) : null}
            </ResponsiveGrid>
          ) : null}

          {hasAnyMenu ? (
            <View className="gap-4">
              {flatMenuItems.length > 0 ? (
                <HomeMenuGrid
                  title="Manage Event Modules"
                  onSelect={navigateTo}
                  items={flatMenuItems}
                />
              ) : null}
              {groupedSections.map((section) => (
                <HomeMenuGrid
                  key={section.key}
                  title={section.title}
                  onSelect={navigateTo}
                  items={section.items}
                />
              ))}
            </View>
          ) : null}

          {!hasAnyMenu && !canViewGuests && !canViewOperations ? (
            <EmptyState
              title="No Screens Assigned"
              subtitle="No active screens with view access are configured for your role or user."
            />
          ) : null}
        </>
      )}
    </ScreenShell>
  );
}

export default RightsBasedDashboardScreen;
