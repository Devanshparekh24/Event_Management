import { type Href, router } from 'expo-router';
import {
  Briefcase,
  LayoutGrid,
  LogIn,
  ShieldCheck,
  Smartphone,
  UserCheck,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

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
import {
  useActiveEvent,
  useDeleteEventMutation,
} from '@/hooks/queries/use-event-queries';
import { useActiveHousehold } from '@/hooks/queries/use-guest-queries';
import { useVendorsQuery } from '@/hooks/queries/use-vendor-queries';
import VendorProfileScreen from '@/screens/vendor/VendorProfileScreen';
import { useAppStore } from '@/store/use-app-store';
import type { RoleKind } from '@/types/models';

const ROLE_LINKS: {
  key: RoleKind | 'LOGIN' | 'REGISTER';
  label: string;
  route: Href;
  Icon: typeof ShieldCheck;
}[] = [
  {
    key: 'HOST',
    label: 'Host Center',
    route: '/(host)',
    Icon: ShieldCheck,
  },
  {
    key: 'GUEST',
    label: 'Guest Portal',
    route: '/(guest)',
    Icon: UserCheck,
  },
  {
    key: 'VENDOR',
    label: 'Vendor Hub',
    route: '/(vendor)',
    Icon: Briefcase,
  },
  {
    key: 'LOGIN',
    label: 'Sign In',
    route: '/(auth)/login',
    Icon: LogIn,
  },
  {
    key: 'REGISTER',
    label: 'Register / OTP',
    route: '/(auth)/register',
    Icon: Smartphone,
  },
];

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
            badge={currentUser.verified ? 'Verified Account' : 'Guest Session'}
            rightBadge={role}
            title={currentUser.name}
            subtitle={`${currentUser.phone} • ${currentUser.city}`}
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
                {eventList.length > 1 ? (
                  <AppButton
                    label={`Remove "${activeTemplate.title}"`}
                    variant="danger"
                    size="sm"
                    loading={deleteEventMutation.isPending}
                    onPress={async () => {
                      const title = activeTemplate.title;
                      const res =
                        await deleteEventMutation.mutateAsync(eventTemplateKey);
                      if (res.deletedKey && res.fallbackKey) {
                        switchTemplate(res.fallbackKey, { silent: true });
                        showToast(`Removed event "${title}".`, 'amber');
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
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                Switch Role Perspective
              </Text>
              <Pressable
                onPress={() => router.replace('/')}
                className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <LayoutGrid size={11} color={isDark ? '#FBBF24' : '#1B365D'} />
                <Text className="text-[10px] font-bold text-navy-900 dark:text-amber-300">
                  Role Launcher
                </Text>
              </Pressable>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {ROLE_LINKS.map((item) => {
                const active = item.key === role;
                const RoleIcon = item.Icon;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => router.replace(item.route)}
                    className={`flex-1 min-w-[45%] p-2.5 rounded-xl border flex-row items-center gap-2 ${
                      active
                        ? 'bg-navy-900 dark:bg-amber-500 border-navy-900 dark:border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <RoleIcon
                      size={15}
                      color={
                        active
                          ? isDark
                            ? '#0F213E'
                            : '#FBBF24'
                          : isDark
                            ? '#94A3B8'
                            : '#475569'
                      }
                    />
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? 'text-white dark:text-navy-950'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </SectionCard>
        </>
      )}
    </ScreenShell>
  );
}
