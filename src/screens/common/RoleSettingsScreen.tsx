import { router } from 'expo-router';
import { LogIn, LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  AppButton,
  Badge,
  ChipSelector,
  HeroBannerCard,
  InfoRow,
  ScreenShell,
  SectionCard,
  SegmentedTabs,
  ThemeToggle,
} from '@/components/common';
import { useThemeControl } from '@/context/theme-context';
import { useLogout } from '@/hooks/queries/use-auth-queries';
import {
  useActiveEvent,
  useDeleteEventMutation,
} from '@/hooks/queries/use-event-queries';
import { useActiveHousehold } from '@/hooks/queries/use-guest-queries';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import { EVENT_MASTER_ROUTE } from '@/screens/auth/auth-shared';
import VendorProfileScreen from '@/screens/vendor/VendorProfileScreen';
import { handleError } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type { RoleKind } from '@/types/models';

export interface RoleSettingsScreenProps {
  role?: RoleKind;
}

export default function RoleSettingsScreen({
  role = 'HOST',
}: RoleSettingsScreenProps) {
  const { isDark } = useThemeControl();
  const { activeTemplate, eventList, eventTemplateKey, switchTemplate } =
    useActiveEvent();
  const deleteEventMutation = useDeleteEventMutation();
  const { households, activeHousehold } = useActiveHousehold();
  const { data: vendors = [] } = useVendorsQuery();

  const currentUser = useAppStore((s) => s.currentUser);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const activeEventRole = useAppStore((s) => s.activeEventRole);
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const eventAccess = useAppStore((s) => s.activeEventRights.EVENT_MASTER);
  const canDeleteEvent = eventAccess ? eventAccess.isDelete : true;
  const handleLogout = useLogout();
  const roomsPublished = useAppStore((s) => s.roomsPublished);
  const toggleRoomsPublished = useAppStore((s) => s.toggleRoomsPublished);
  const catererBuffer10 = useAppStore((s) => s.catererBuffer10);
  const toggleCatererBuffer10 = useAppStore((s) => s.toggleCatererBuffer10);
  const chiefCoordinatorVendorId = useAppStore(
    (s) => s.chiefCoordinatorVendorId,
  );
  const setSelectedHouseholdId = useAppStore((s) => s.setSelectedHouseholdId);
  const showToast = useAppStore((s) => s.showToast);

  const [vendorTab, setVendorTab] = useState<'PREFERENCES' | 'PROFILE'>(
    'PREFERENCES',
  );

  const chiefCoordinator =
    vendors.find((v) => v.id === chiefCoordinatorVendorId) || null;

  const roleSubtitle =
    role === 'HOST'
      ? 'Host Preferences & Access'
      : role === 'GUEST'
        ? 'Guest Profile & Household'
        : 'Vendor Preferences & Registration';

  const handleToggleRooms = () => {
    const next = !roomsPublished;
    toggleRoomsPublished();
    showToast(
      next
        ? 'Room allotments published live to all Guest apps!'
        : 'Room allotments set back to Tentative draft',
    );
  };

  return (
    <ScreenShell
      badge={`${role} Settings`}
      subtitle={roleSubtitle}
      title="Settings & Account"
      narrow
      keyboardAvoiding={role === 'VENDOR' && vendorTab === 'PROFILE'}
      showRoleSwitcher
    >
      {role === 'VENDOR' ? (
        <SegmentedTabs
          value={vendorTab}
          onChange={setVendorTab}
          options={[
            { value: 'PREFERENCES', label: 'App Settings' },
            { value: 'PROFILE', label: 'Vendor Profile & Reg', tone: 'amber' },
          ]}
        />
      ) : null}

      {role === 'VENDOR' && vendorTab === 'PROFILE' ? (
        <VendorProfileScreen embedded />
      ) : (
        <>
          <HeroBannerCard
            badge={isAuthenticated ? 'Verified Account' : 'Session'}
            rightBadge={role}
            title={currentUser.name}
            subtitle={
              [currentUser.phone, currentUser.city].filter(Boolean).join(' • ') ||
              'Not signed in'
            }
            footer={`Active Event: ${activeTemplate.title}`}
          />

          <SectionCard className="gap-2.5">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                Appearance & Theme 
              </Text>
              <Badge label={isDark ? 'Dark Mode' : 'Light Mode'} tone="navy" />
            </View>
            <ThemeToggle variant="segmented" />
          </SectionCard>

          {role === 'HOST' ? (
            <SectionCard className="gap-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                  Event & Operations Controls
                </Text>
                <AppButton
                  label="+ New Event"
                  variant="accent"
                  size="sm"
                  fullWidth={false}
                  onPress={() => router.push('/modals/host-event')}
                />
              </View>

              <View className="gap-1.5">
                <Text className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Active Event ({eventList.length} total)
                </Text>
                <ChipSelector
                  items={eventList.map((ev) => ({
                    value: ev.key,
                    label: ev.title,
                  }))}
                  selectedValue={eventTemplateKey}
                  onSelect={switchTemplate}
                  wrap
                />
                {canDeleteEvent && eventTemplateKey ? (
                  <AppButton
                    label={`Delete "${activeTemplate.title}"`}
                    variant="danger"
                    size="sm"
                    loading={deleteEventMutation.isPending}
                    onPress={async () => {
                      const title = activeTemplate.title;
                      try {
                        const res = await deleteEventMutation.mutateAsync(
                          selectedEventId || eventTemplateKey,
                        );
                        if (res.fallbackKey) {
                          switchTemplate(res.fallbackKey, { silent: true });
                        } else {
                          router.replace(EVENT_MASTER_ROUTE);
                        }
                        showToast(`Deleted event "${title}".`, 'amber');
                      } catch (err) {
                        handleError(err, { context: 'DeleteEvent' });
                      }
                    }}
                  />
                ) : null}
              </View>

              <View className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-slate-900 dark:text-white">
                    Guest Room Visibility
                  </Text>
                  <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                    {roomsPublished
                      ? 'Published live to Guests'
                      : 'Draft mode (Hidden)'}
                  </Text>
                </View>
                <AppButton
                  label={roomsPublished ? 'Published ✓' : 'Publish'}
                  onPress={handleToggleRooms}
                  variant={roomsPublished ? 'success' : 'primary'}
                  size="sm"
                  fullWidth={false}
                />
              </View>

              <View className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-slate-900 dark:text-white">
                    Caterer +10% Safety Buffer
                  </Text>
                  <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                    Auto-adds reserve plates in plate calculator
                  </Text>
                </View>
                <AppButton
                  label={catererBuffer10 ? 'Enabled ✓' : 'Disabled'}
                  onPress={toggleCatererBuffer10}
                  variant={catererBuffer10 ? 'success' : 'subtle'}
                  size="sm"
                  fullWidth={false}
                />
              </View>

              <View className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 gap-2">
                <InfoRow
                  label="Chief Coordinator"
                  value={
                    chiefCoordinator ? chiefCoordinator.name : 'Not Assigned'
                  }
                />
                <AppButton
                  label="Change Chief Coordinator"
                  variant="subtle"
                  size="sm"
                  onPress={() => router.push('/modals/assign-coordinator')}
                />
              </View>
            </SectionCard>
          ) : null}

          {role === 'GUEST' ? (
            <SectionCard className="gap-2.5">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                Active Guest Group / Household
              </Text>
              <ChipSelector
                items={households.map((hh) => ({
                  value: hh.id,
                  label: `${hh.groupName} (${hh.paxCount})`,
                }))}
                selectedValue={activeHousehold.id}
                onSelect={setSelectedHouseholdId}
                wrap
              />
              <InfoRow
                label="Stay Mode"
                value={activeHousehold.stayType}
                tone="emerald"
              />
              <InfoRow
                label="ID Status"
                value={activeHousehold.idStatus}
                tone={
                  activeHousehold.idStatus === 'VERIFIED' ? 'emerald' : 'amber'
                }
              />
            </SectionCard>
          ) : null}

          <SectionCard className="gap-2.5">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              Event Workspace & Access
            </Text>
            <InfoRow
              label="Selected Event"
              value={activeTemplate.title || (selectedEventId ? `#${selectedEventId}` : 'None')}
              tone="default"
            />
            <InfoRow
              label="Active Event Role"
              value={activeEventRole || 'EVENT_MASTER'}
              tone="emerald"
            />
            <AppButton
              label="Open All Events (Event Master)"
              variant="primary"
              onPress={() => router.replace(EVENT_MASTER_ROUTE)}
            />
          </SectionCard>

          <SectionCard className="gap-2.5">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              Account Session
            </Text>
            {isAuthenticated ? (
              <AppButton
                label="Sign Out"
                variant="danger"
                leftIcon={<LogOut color="#FFFFFF" size={15} />}
                onPress={() => {
                  handleLogout();
                  router.replace('/(auth)/login');
                }}
              />
            ) : (
              <AppButton
                label="Sign In to Your Account"
                variant="primary"
                leftIcon={<LogIn color="#FFFFFF" size={15} />}
                onPress={() => router.push('/(auth)/login')}
              />
            )}
          </SectionCard>
        </>
      )}
    </ScreenShell>
  );
}
