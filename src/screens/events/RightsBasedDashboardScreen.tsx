import { type Href, router } from "expo-router";
import * as LucideIcons from "lucide-react-native";
import {
  BedDouble,
  Briefcase,
  CalendarPlus,
  CarFront,
  IdCard,
  LayoutGrid,
  type LucideIcon,
  Ticket,
  Users,
  Utensils,
} from "lucide-react-native";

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

function resolveScreenIcon(iconName?: string | null): LucideIcon | null {
  if (!iconName) return null;
  const trimmed = iconName.trim();
  if (!trimmed) return null;

  const direct = (LucideIcons as Record<string, unknown>)[trimmed];
  if (
    typeof direct === "function" ||
    (typeof direct === "object" && direct !== null)
  ) {
    return direct as LucideIcon;
  }

  const normalized = trimmed.replace(/[^a-z0-9]/gi, "").toLowerCase();
  return ICON_LOOKUP.get(normalized) ?? null;
}
import { useMemo } from "react";
import { View } from "react-native";

import {
  EmptyState,
  HomeMenuGrid,
  ResponsiveGrid,
  ScreenShell,
} from "@/components/common";
import { KpiCard } from "@/components/host/KpiCard";
import {
  useActiveEvent,
  useInvitedEventsQuery,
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

interface ScreenVisualMeta {
  defaultRoute: string;
  subtitle: string;
  badge?: string;
  badgeTone: BadgeTone;
  Icon: LucideIcon;
  iconColor: string;
  iconBgClass: string;
}

interface ResolvedScreenNode {
  screen: ScreenMasterItem;
  rights: ScreenAccessRights;
  route: string;
  children: ResolvedScreenNode[];
}

function RightsBasedDashboardScreen() {
  const { activeTemplate } = useActiveEvent();
  const userId = useAppStore((s) => s.userId);
  const mobile = useAppStore((s) => s.mobile);
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const activeEventRoleId = useAppStore((s) => s.activeEventRoleId);
  const activeEventRole = useAppStore((s) => s.activeEventRole);
  const currentUserRole = useAppStore((s) => s.currentUser.role);
  const resolvedRole = activeEventRole ?? currentUserRole ?? "HOST";

  const {
    data: screens = [],
    isRefetching: screensRefetching,
    refetch: refetchScreens,
  } = useScreensQuery();
  const {
    data: roleScreenAccess = [],
    isRefetching: accessRefetching,
    refetch: refetchRoleScreenAccess,
  } = useRoleScreenAccessQuery(
    activeEventRoleId ?? activeTemplate.roleId ?? null,
    Boolean(activeEventRoleId ?? activeTemplate.roleId),
  );
  const {
    data: userEventScreenMappings = [],
    isRefetching: screenMappingsRefetching,
    refetch: refetchUserEventScreenMappings,
  } = useUserEventScreenMappingsQuery(
    activeTemplate.eventId ?? null,
    Boolean(userId && activeTemplate.eventId),
  );
  const effectiveRoleId = activeEventRoleId ?? activeTemplate.roleId ?? null;

  useInvitedEventsQuery(Boolean(userId || mobile));
  const { data: households = [] } = useHouseholdsQuery();
  const { data: rooms = [] } = useRoomsQuery();
  const { data: pickupTrips = [] } = usePickupTripsQuery();
  const { data: vendors = [] } = useVendorsQuery();

  const metrics = getDashboardMetrics(households, rooms);

  const visualMetaByCode = useMemo<Record<string, ScreenVisualMeta>>(
    () => ({
      SUB_EVENTS: {
        defaultRoute: "/event/sub-events",
        subtitle: "Ceremonies, venues & budgets",
        badge: `${activeTemplate.subEvents.length}`,
        badgeTone: "navy",
        Icon: CalendarPlus,
        iconColor: "#1B365D",
        iconBgClass: "bg-navy-50 dark:bg-navy-900/60",
      },
      GUESTS: {
        defaultRoute: "/event/guests",
        subtitle: "Households, solo & friend invites",
        badge: `${households.length}`,
        badgeTone: "emerald",
        Icon: Users,
        iconColor: "#059669",
        iconBgClass: "bg-emerald-50 dark:bg-emerald-500/20",
      },
      OPERATIONS: {
        defaultRoute: "/event/operations",
        subtitle: `${pickupTrips.length} trips • ${rooms.length} rooms`,
        badge: `${metrics.allottedRooms}/${metrics.totalRooms}`,
        badgeTone: "indigo",
        Icon: CarFront,
        iconColor: "#4F46E5",
        iconBgClass: "bg-indigo-50 dark:bg-indigo-500/20",
      },
      CATERER: {
        defaultRoute: "/event/caterer",
        subtitle: "Meal counts & dietary split",
        badge: `${metrics.totalPax} Pax`,
        badgeTone: "amber",
        Icon: Utensils,
        iconColor: "#D97706",
        iconBgClass: "bg-amber-50 dark:bg-amber-500/20",
      },
      VENDORS: {
        defaultRoute: "/event/vendors",
        subtitle: "Services, quotes & payouts",
        badge: `${vendors.length}`,
        badgeTone: "gold",
        Icon: Briefcase,
        iconColor: "#B45309",
        iconBgClass: "bg-amber-100/70 dark:bg-amber-500/20",
      },
      VEHICLES: {
        defaultRoute: "/vehicles",
        subtitle: "Fleet, drivers & assignments",
        badgeTone: "indigo",
        Icon: CarFront,
        iconColor: "#4F46E5",
        iconBgClass: "bg-indigo-50 dark:bg-indigo-500/20",
      },
    }),
    [
      activeTemplate.subEvents.length,
      households.length,
      metrics.allottedRooms,
      metrics.totalPax,
      metrics.totalRooms,
      pickupTrips.length,
      rooms.length,
      vendors.length,
    ],
  );
  

  // Build effective permission map from EVE_USER_EVENT_SCREEN_MAPPING (preferred) or ROLE_SCREEN_ACCESS x EVE_SCREEN_MASTER
  const { rightsByCode, rootNodes, hasDbAccessConfig } = useMemo(() => {
    const activeScreens = screens.filter((s) => s.isActive);
    const userMappingsByScreenId = new Map(
      userEventScreenMappings
        .filter((m) => m.screenId !== null)
        .map((m) => [m.screenId as number, m]),
    );
    const useUserScreenMappings = userMappingsByScreenId.size > 0;
    const hasConfig =
      activeScreens.length > 0 &&
      (useUserScreenMappings || roleScreenAccess.length > 0);
    if (!hasConfig) {
      return {
        rightsByCode: {} as Record<string, ScreenAccessRights>,
        rootNodes: [] as ResolvedScreenNode[],
        hasDbAccessConfig: false,
      };
    }

    const accessByScreenId = new Map(
      roleScreenAccess.filter((a) => a.isActive).map((a) => [a.screenId, a]),
    );

    const byCode: Record<string, ScreenAccessRights> = {};
    const nodeById = new Map<number, ResolvedScreenNode>();

    activeScreens.forEach((screen) => {
      const screenAccess = useUserScreenMappings
        ? userMappingsByScreenId.get(screen.screenId)
        : accessByScreenId.get(screen.screenId);
      if (!screenAccess) return;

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

      if (!rights.isView) return;

      const fallbackRoute = visualMetaByCode[screen.screenCode]?.defaultRoute;
      const route = screen.routeName || fallbackRoute || "";
      nodeById.set(screen.screenId, {
        screen,
        rights,
        route,
        children: [],
      });
    });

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
      hasDbAccessConfig: true,
    };
  }, [roleScreenAccess, screens, userEventScreenMappings, visualMetaByCode]);

  const canViewScreen = (code: string) => {
    if (hasDbAccessConfig) return Boolean(rightsByCode[code]?.isView);
    return true;
  };

  const canViewGuests = canViewScreen("GUESTS");
  const canViewOperations = canViewScreen("OPERATIONS");

  const toMenuItem = (node: ResolvedScreenNode) => {
    if (!node.route) return null;
    const meta = visualMetaByCode[node.screen.screenCode];
    const permissionSummary = [
      node.rights.isAdd ? "Add" : null,
      node.rights.isEdit ? "Edit" : null,
      node.rights.isDelete ? "Delete" : null,
      node.rights.isSpecial ? "Special" : null,
    ]
      .filter(Boolean)
      .join(" • ");

    return {
      key: node.route,
      title: node.screen.screenName,
      subtitle: meta?.subtitle || permissionSummary || "View Access",
      badge: meta?.badge,
      badgeTone: meta?.badgeTone ?? ("navy" as const),
      Icon: resolveScreenIcon(node.screen.iconName) ?? LayoutGrid,
      iconColor: meta?.iconColor ?? "#1B365D",
      iconBgClass: meta?.iconBgClass ?? "bg-navy-50 dark:bg-navy-900/60",
    };
  };

  // Fallback menu items when /screens or /role-screen-access is empty
  const fallbackMenuItems = [
    canViewScreen("SUB_EVENTS")
      ? {
          key: "/event/sub-events",
          title: "Sub-Events",
          ...visualMetaByCode.SUB_EVENTS,
        }
      : null,
    canViewScreen("GUESTS")
      ? {
          key: "/event/guests",
          title: "Guests & Groups",
          ...visualMetaByCode.GUESTS,
        }
      : null,
    canViewScreen("OPERATIONS")
      ? {
          key: "/event/operations",
          title: "Pickup & Rooms",
          ...visualMetaByCode.OPERATIONS,
        }
      : null,
    canViewScreen("CATERER")
      ? {
          key: "/event/caterer",
          title: "Caterer Plates",
          ...visualMetaByCode.CATERER,
        }
      : null,
    canViewScreen("VENDORS")
      ? {
          key: "/event/vendors",
          title: "Vendors",
          ...visualMetaByCode.VENDORS,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const groupedSections = hasDbAccessConfig
    ? rootNodes
        .filter((node) => node.children.length > 0)
        .map((parent) => ({
          key: String(parent.screen.screenId),
          title: parent.screen.screenName,
          items: parent.children
            .map(toMenuItem)
            .filter((item): item is NonNullable<typeof item> => item !== null),
        }))
        .filter((section) => section.items.length > 0)
    : [];

  const flatDbMenuItems = hasDbAccessConfig
    ? rootNodes
        .filter(
          (node) =>
            node.screen.screenCode !== "HOST_DASHBOARD" &&
            node.children.length === 0,
        )
        .map(toMenuItem)
        .filter((item): item is NonNullable<typeof item> => item !== null)
    : [];

  const hasAnyMenu = hasDbAccessConfig
    ? flatDbMenuItems.length > 0 || groupedSections.length > 0
    : fallbackMenuItems.length > 0;

  const handleRefresh = () => {
    void refetchScreens();
    if (effectiveRoleId) void refetchRoleScreenAccess();
    if (userId && activeTemplate.eventId) void refetchUserEventScreenMappings();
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
              onPress={() => router.push("/event/guests" as Href)}
            />
          ) : null}
          {canViewOperations ? (
            <KpiCard
              label="Inbound Tickets"
              value={`${metrics.ticketsLinked}/${metrics.residingPax}`}
              unit="100%"
              subtitle={`${metrics.returnPendingGroups} Return Pending`}
              subtitleTone="amber"
              icon={<Ticket color="#059669" size={16} />}
              iconBgClass="bg-emerald-50 dark:bg-emerald-500/20"
              onPress={() => router.push("/event/operations" as Href)}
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
              onPress={() => router.push("/event/guests" as Href)}
            />
          ) : null}
          {canViewOperations ? (
            <KpiCard
              label="Rooms Allotted"
              value={`${metrics.allottedRooms}/${metrics.totalRooms}`}
              unit="Rooms"
              subtitle={
                roomsPublished ? "Published to Guests" : "Draft Mode (Hidden)"
              }
              subtitleTone={roomsPublished ? "emerald" : "amber"}
              icon={<BedDouble color="#4F46E5" size={16} />}
              iconBgClass="bg-indigo-50 dark:bg-indigo-500/20"
              onPress={() => router.push("/event/operations" as Href)}
            />
          ) : null}
        </ResponsiveGrid>
      ) : null}

      {hasDbAccessConfig ? (
        <View className="gap-4">
          {flatDbMenuItems.length > 0 ? (
            <HomeMenuGrid
              title="Manage Event Modules"
              onSelect={(route) => router.push(route as Href)}
              items={flatDbMenuItems}
            />
          ) : null}
          {groupedSections.map((section) => (
            <HomeMenuGrid
              key={section.key}
              title={section.title}
              onSelect={(route) => router.push(route as Href)}
              items={section.items}
            />
          ))}
        </View>
      ) : fallbackMenuItems.length > 0 ? (
        <HomeMenuGrid
          title="Manage Event Moduless"
          onSelect={(route) => router.push(route as Href)}
          items={fallbackMenuItems}
        />
      ) : null}

      {!hasAnyMenu && !canViewGuests && !canViewOperations ? (
        <EmptyState
          title="No Screens Assigned"
          subtitle="No active screens with view access are configured for your role in ROLE_SCREEN_ACCESS."
        />
      ) : null}
    </ScreenShell>
  );
}
export default RightsBasedDashboardScreen;
