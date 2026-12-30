import {
  Contact,
  ContactField,
  ContactsSortOrder,
  requestPermissionsAsync,
} from 'expo-contacts';
import * as Linking from 'expo-linking';
import {
  Archive,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Link2,
  Phone,
  Plus,
  Send,
  Smartphone,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  AppModal,
  ChipSelector,
  ConfirmDeleteModal,
  EmptyState,
  HeaderActionPill,
  ResponsiveGrid,
  ScreenShell,
  SegmentedTabs,
} from '@/components/common';
import { AppInput } from '@/components/ui/AppInput';
import { Badge } from '@/components/ui/Badge';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import {
  useArchiveGuestGroupMutation,
  useCreateGuestGroupMutation,
  useGuestGroupsQuery,
  useInviteGroupTypesQuery,
  useSendGroupInviteMutation,
} from '@/hooks/queries/use-invite-queries';
import type { GuestMemberCreateInput } from '@/services/invites-api';
import { useAppStore } from '@/store/use-app-store';
import type {
  GuestGroupMasterItem,
  GuestSource,
  InviteGroupTypeItem,
} from '@/types/models';
import {
  downloadGuestTemplate,
  fetchGoogleSheetGuests,
  type ParsedGuestSheetResult,
  parseDelimitedGuestText,
  pickGuestSpreadsheetFile,
} from '@/utils/guest-spreadsheet';

interface DraftMemberRow {
  key: string;
  name: string;
  mobileNo: string;
  city: string;
}

interface DeviceContactItem {
  id: string;
  name: string;
  mobileNo: string;
  email?: string | null;
}

function makeDraftRow(seed = 1): DraftMemberRow {
  return {
    key: `row-${Date.now()}-${seed}-${Math.floor(Math.random() * 1000)}`,
    name: '',
    mobileNo: '',
    city: '',
  };
}

function getSourceBadgeTone(source: GuestSource) {
  if (source === 'CONTACT') return 'emerald' as const;
  if (source === 'EXCEL') return 'indigo' as const;
  return 'navy' as const;
}

function formatWhatsAppPhone(mobileNo: string): string {
  const digits = mobileNo.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function buildWhatsAppUrl(mobileNo: string, message: string): string {
  const phone = formatWhatsAppPhone(mobileNo);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function buildInviteMessage(
  group: GuestGroupMasterItem,
  eventTitle: string,
  guestName?: string | null,
): string {
  const greeting = guestName
    ? `Namaste ${guestName},`
    : `Namaste ${group.groupName},`;
  const subEventLine = group.subEventName
    ? `\nEvent: ${eventTitle} — ${group.subEventName}`
    : `\nEvent: ${eventTitle}`;
  const venueLine = group.subEventVenue ? `\nVenue: ${group.subEventVenue}` : '';
  const dateLine = group.subEventDate ? `\nDate: ${group.subEventDate}` : '';
  return `${greeting}\n\nYou are warmly invited!${subEventLine}${dateLine}${venueLine}\n\nLooking forward to celebrating with you.`;
}

function isIndividualType(type?: InviteGroupTypeItem | null): boolean {
  return Boolean(type && /individual|solo/i.test(type.groupName));
}

export default function HostGuestsScreen() {
  const { activeTemplate } = useActiveEvent();
  const userId = useAppStore((s) => s.userId);
  const showToast = useAppStore((s) => s.showToast);

  const subEvents = useMemo(
    () => activeTemplate.subEvents ?? [],
    [activeTemplate.subEvents],
  );
  const [pickedSubEventId, setPickedSubEventId] = useState<string>(
    subEvents[0]?.id ?? '',
  );
  const selectedSubEventId = subEvents.some((se) => se.id === pickedSubEventId)
    ? pickedSubEventId
    : (subEvents[0]?.id ?? '');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('ALL');
  const [showArchived, setShowArchived] = useState(false);

  const { data: groupTypes = [] } = useInviteGroupTypesQuery();
  const {
    data: groups = [],
    isLoading,
    isRefetching,
    refetch,
  } = useGuestGroupsQuery(
    {
      subEventId: selectedSubEventId || null,
      eventId: selectedSubEventId ? null : activeTemplate.eventId ?? null,
      groupTypeId: selectedTypeFilter === 'ALL' ? null : selectedTypeFilter,
      includeArchived: showArchived,
    },
    Boolean(selectedSubEventId || activeTemplate.eventId),
  );

  const createGroupMutation = useCreateGuestGroupMutation();
  const archiveGroupMutation = useArchiveGuestGroupMutation();
  const sendInviteMutation = useSendGroupInviteMutation();

  // Add / Import Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [sourceMode, setSourceMode] = useState<GuestSource>('MANUAL');
  const [formGroupTypeId, setFormGroupTypeId] = useState<string>('');
  const [formGroupName, setFormGroupName] = useState('');
  const [manualRows, setManualRows] = useState<DraftMemberRow[]>([
    makeDraftRow(1),
  ]);

  // Phone contacts state (read directly from device)
  const [deviceContacts, setDeviceContacts] = useState<DeviceContactItem[]>([]);
  const [selectedContactIds, setSelectedContactIds] = useState<Set<string>>(
    new Set(),
  );
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [contactSearch, setContactSearch] = useState('');
  const [contactDropdownOpen, setContactDropdownOpen] = useState(false);

  // Excel / CSV / Google Sheet state
  const [excelText, setExcelText] = useState('');
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [importedSheet, setImportedSheet] =
    useState<ParsedGuestSheetResult | null>(null);
  const [sheetLoading, setSheetLoading] = useState(false);

  // Archive confirmation modal state
  const [archivingGroup, setArchivingGroup] =
    useState<GuestGroupMasterItem | null>(null);

  const effectiveFormGroupTypeId = groupTypes.some(
    (t) => t.id === formGroupTypeId,
  )
    ? formGroupTypeId
    : (groupTypes[0]?.id ?? '');

  const selectedFormGroupType = useMemo(
    () => groupTypes.find((t) => t.id === effectiveFormGroupTypeId) ?? null,
    [effectiveFormGroupTypeId, groupTypes],
  );
  const isIndividual = isIndividualType(selectedFormGroupType);

  const pastedExcelResult = useMemo(
    () => parseDelimitedGuestText(excelText),
    [excelText],
  );
  const activeSheetResult = importedSheet ?? pastedExcelResult;
  const parsedExcelMembers = activeSheetResult.valid;
  const excelMissingMobile = activeSheetResult.missingMobileCount;

  const selectedDeviceContacts = useMemo(
    () => deviceContacts.filter((c) => selectedContactIds.has(c.id)),
    [deviceContacts, selectedContactIds],
  );

  const filteredDeviceContacts = useMemo(() => {
    const query = contactSearch.trim().toLowerCase();
    if (!query) return deviceContacts;
    return deviceContacts.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.mobileNo.toLowerCase().includes(query),
    );
  }, [contactSearch, deviceContacts]);

  const subEventChips = useMemo(
    () =>
      subEvents.map((se) => ({
        value: se.id,
        label: se.name || se.venueArea || `Sub-Event #${se.id}`,
      })),
    [subEvents],
  );

  const typeTabs = useMemo(
    () => [
      { value: 'ALL', label: 'All Types' },
      ...groupTypes.map((gt) => ({
        value: gt.id,
        label: gt.groupName.replace(' Group', ''),
      })),
    ],
    [groupTypes],
  );

  const openAddModal = (initialSource: GuestSource = 'MANUAL') => {
    setSourceMode(initialSource);
    setFormGroupName('');
    setManualRows([makeDraftRow(1)]);
    setExcelText('');
    setGoogleSheetUrl('');
    setImportedSheet(null);
    setSelectedContactIds(new Set());
    setContactSearch('');
    setContactDropdownOpen(false);
    setContactsError(null);
    if (!formGroupTypeId && groupTypes.length > 0) {
      setFormGroupTypeId(groupTypes[0].id);
    }
    setModalVisible(true);
    if (initialSource === 'CONTACT' && deviceContacts.length === 0) {
      void loadDeviceContacts();
    }
  };

  const loadDeviceContacts = async () => {
    if (Platform.OS === 'web') {
      setContactsError(
        'Phone contacts are not available on Web. Use Manual or Excel/CSV instead.',
      );
      return;
    }
    setLoadingContacts(true);
    setContactsError(null);
    try {
      const { status } = await requestPermissionsAsync();
      if (status !== 'granted') {
        const msg =
          'Contacts permission denied. Enable it in device settings and tap Refresh.';
        setContactsError(msg);
        showToast(msg, 'amber');
        return;
      }
      const data = await Contact.getAllDetails(
        [
          ContactField.FULL_NAME,
          ContactField.GIVEN_NAME,
          ContactField.FAMILY_NAME,
          ContactField.PHONES,
          ContactField.EMAILS,
        ],
        { sortOrder: ContactsSortOrder.GivenName },
      );
      const mapped: DeviceContactItem[] = data
        .map((c, idx) => {
          const fallbackName = [c.givenName, c.familyName]
            .filter(Boolean)
            .join(' ')
            .trim();
          const name = (c.fullName || fallbackName).trim();
          return {
            id: c.id ?? `${name}-${idx}`,
            name,
            mobileNo: c.phones?.[0]?.number?.trim() ?? '',
            email: c.emails?.[0]?.address?.trim() ?? null,
          };
        })
        .filter((c) => c.name.length > 0);
      setDeviceContacts(mapped);
      if (mapped.length === 0) {
        setContactsError(
          'No contacts found on this device. Add contacts in the phone app and tap Refresh.',
        );
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Unable to read phone contacts.';
      setContactsError(msg);
      showToast('Unable to read phone contacts.', 'rose');
    } finally {
      setLoadingContacts(false);
    }
  };

  const toggleContactSelection = (id: string) => {
    setSelectedContactIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSourceChange = (nextSource: GuestSource) => {
    setSourceMode(nextSource);
    if (nextSource === 'CONTACT' && deviceContacts.length === 0) {
      void loadDeviceContacts();
    }
  };

  const handlePickSpreadsheet = async () => {
    setSheetLoading(true);
    try {
      const result = await pickGuestSpreadsheetFile();
      if (!result) return;
      setImportedSheet(result);
      showToast(
        `Loaded ${result.valid.length} valid guest(s) from ${result.fileName ?? 'file'}.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to read file.',
        'rose',
      );
    } finally {
      setSheetLoading(false);
    }
  };

  const handleLoadGoogleSheet = async () => {
    if (!googleSheetUrl.trim()) {
      showToast('Paste a Google Sheet link first.', 'amber');
      return;
    }
    setSheetLoading(true);
    try {
      const result = await fetchGoogleSheetGuests(googleSheetUrl);
      setImportedSheet(result);
      showToast(
        `Loaded ${result.valid.length} valid guest(s) from Google Sheet.`,
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to fetch Google Sheet.',
        'rose',
      );
    } finally {
      setSheetLoading(false);
    }
  };

  const handleDownloadTemplate = async (format: 'xlsx' | 'csv') => {
    try {
      const fileName = await downloadGuestTemplate(format);
      showToast(`Template ready: ${fileName}`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to create template.',
        'rose',
      );
    }
  };

  const handleSave = async () => {
    if (!userId) {
      showToast('Please sign in first.', 'amber');
      return;
    }
    if (!selectedSubEventId) {
      showToast('Select a sub-event first.', 'amber');
      return;
    }

    let members: GuestMemberCreateInput[] = [];
    if (sourceMode === 'MANUAL') {
      const rowsToUse = isIndividual ? manualRows.slice(0, 1) : manualRows;
      const filledRows = rowsToUse.filter((row) => row.name.trim().length > 0);
      const missingMobileRow = filledRows.find(
        (row) => row.mobileNo.trim().length === 0,
      );
      if (missingMobileRow) {
        showToast(
          `Mobile number is required for "${missingMobileRow.name.trim()}" (for WhatsApp invite).`,
          'amber',
        );
        return;
      }
      members = filledRows.map((row) => ({
        name: row.name.trim(),
        mobileNo: row.mobileNo.trim(),
        city: row.city.trim() || null,
        source: 'MANUAL' as const,
      }));
    } else if (sourceMode === 'CONTACT') {
      members = deviceContacts
        .filter(
          (c) => selectedContactIds.has(c.id) && c.mobileNo.trim().length > 0,
        )
        .map((c) => ({
          name: c.name,
          mobileNo: c.mobileNo.trim(),
          source: 'CONTACT' as const,
        }));
    } else {
      members = parsedExcelMembers;
    }

    if (members.length === 0) {
      showToast('Add at least one guest before saving.', 'amber');
      return;
    }

    const groupName =
      formGroupName.trim() ||
      (isIndividual ? members[0].name : `${selectedFormGroupType?.groupName ?? 'Guest Group'}`);

    await createGroupMutation.mutateAsync({
      subEventId: selectedSubEventId,
      userId,
      groupName,
      groupTypeId: effectiveFormGroupTypeId || null,
      source: sourceMode,
      members,
    });

    setModalVisible(false);
    showToast(`Saved "${groupName}" (${members.length} guest${members.length === 1 ? '' : 's'}).`);
  };

  const handleSendInvite = async (
    group: GuestGroupMasterItem,
    targetMember?: { guestName: string | null; mobileNo: string },
  ) => {
    if (!userId) return;
    const recipient =
      targetMember ?? group.members.find((m) => m.mobileNo.trim().length > 0);
    if (!recipient?.mobileNo?.trim()) {
      showToast('No mobile number found to open WhatsApp.', 'amber');
      return;
    }

    const message = buildInviteMessage(
      group,
      activeTemplate.title,
      recipient.guestName,
    );
    const whatsappUrl = buildWhatsAppUrl(recipient.mobileNo, message);

    try {
      await Linking.openURL(whatsappUrl);
    } catch {
      showToast('Unable to open WhatsApp on this device.', 'rose');
      return;
    }

    await sendInviteMutation.mutateAsync({
      groupId: group.guestGroupId,
      sendUserId: userId,
      message,
    });
    showToast(
      `Opened WhatsApp invite for "${recipient.guestName || group.groupName}".`,
    );
  };

  const handleConfirmArchive = async () => {
    if (!archivingGroup) return;
    if (archivingGroup.invites.length > 0) {
      setArchivingGroup(null);
      showToast('Cannot delete a group after an invite has been sent.', 'amber');
      return;
    }
    const target = archivingGroup;
    await archiveGroupMutation.mutateAsync(target.guestGroupId);
    setArchivingGroup(null);
    showToast(`Archived "${target.groupName}".`, 'amber');
  };

  const activeSubEvent = subEvents.find((se) => se.id === selectedSubEventId);

  return (
    <>
      <ScreenShell
        showBack
        badge={`${groups.length} Groups`}
        subtitle={
          activeSubEvent?.name
            ? `${activeTemplate.title} • ${activeSubEvent.name}`
            : activeTemplate.title
        }
        title="Sub-Event Guest Invites"
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        rightSlot={
          <HeaderActionPill
            label="Invite"
            icon={<UserPlus color="#0F213E" size={12} strokeWidth={2.5} />}
            onPress={() => openAddModal('MANUAL')}
          />
        }
      >
        {subEventChips.length > 0 ? (
          <View className="gap-1.5">
            <Text className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Select Sub-Event
            </Text>
            <ChipSelector
              items={subEventChips}
              selectedValue={selectedSubEventId}
              onSelect={setPickedSubEventId}
              accentTone="navy"
            />
          </View>
        ) : null}

        <SegmentedTabs
          value={selectedTypeFilter}
          onChange={setSelectedTypeFilter}
          options={typeTabs}
        />

        <View className="flex-row flex-wrap items-center gap-2">
          <Pressable
            onPress={() => openAddModal('MANUAL')}
            className="flex-row items-center gap-1.5 rounded-full bg-navy-700 px-3 py-2"
          >
            <UserPlus color="#FFFFFF" size={13} />
            <Text className="text-xs font-semibold text-white">Manual</Text>
          </Pressable>
          <Pressable
            onPress={() => openAddModal('CONTACT')}
            className="flex-row items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-2"
          >
            <Smartphone color="#FFFFFF" size={13} />
            <Text className="text-xs font-semibold text-white">
              Import from Contacts
            </Text>
          </Pressable>
          <Pressable
            onPress={() => openAddModal('EXCEL')}
            className="flex-row items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-2"
          >
            <FileSpreadsheet color="#FFFFFF" size={13} />
            <Text className="text-xs font-semibold text-white">Excel / CSV</Text>
          </Pressable>
          <Pressable
            onPress={() => setShowArchived((prev) => !prev)}
            className={`ml-auto flex-row items-center gap-1 rounded-full border px-3 py-2 ${
              showArchived
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/20'
                : 'border-slate-300 dark:border-slate-700'
            }`}
          >
            <Archive color={showArchived ? '#D97706' : '#64748B'} size={12} />
            <Text
              className={`text-xs font-semibold ${
                showArchived
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {showArchived ? 'Showing Archived' : 'Active Only'}
            </Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View className="items-center justify-center py-12">
            <ActivityIndicator size="large" color="#1B365D" />
          </View>
        ) : groups.length === 0 ? (
          <EmptyState
            title="No Guest Groups Yet"
            subtitle="Invite guests manually, from phone contacts, or from Excel/CSV for this sub-event."
            actionLabel="Add Guest / Group"
            onAction={() => openAddModal('MANUAL')}
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {groups.map((group) => {
              const latestInvite = group.invites[0] ?? null;
              return (
                <View
                  key={group.guestGroupId}
                  className="gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <View className="flex-row items-start justify-between gap-2">
                    <View className="flex-1 gap-1">
                      <View className="flex-row flex-wrap items-center gap-1.5">
                        <Text className="text-base font-bold text-slate-900 dark:text-white">
                          {group.groupName}
                        </Text>
                        {!group.isActive ? (
                          <Badge label="Archived" tone="amber" />
                        ) : null}
                      </View>
                      <View className="flex-row flex-wrap items-center gap-1.5">
                        {group.groupTypeName ? (
                          <Badge label={group.groupTypeName} tone="navy" />
                        ) : null}
                        <Badge
                          label={`${group.members.length || group.noOfMember} Member${
                            (group.members.length || group.noOfMember) === 1
                              ? ''
                              : 's'
                          }`}
                          tone="indigo"
                        />
                        {latestInvite ? (
                          <Badge
                            label={`Invite ${latestInvite.sendStatus}`}
                            tone="emerald"
                          />
                        ) : null}
                      </View>
                    </View>

                    {group.isActive ? (
                      <View className="flex-row items-center gap-1.5">
                        <Pressable
                          onPress={() => void handleSendInvite(group)}
                          disabled={sendInviteMutation.isPending}
                          className="rounded-lg bg-emerald-50 p-2 dark:bg-emerald-500/20"
                        >
                          <Send color="#059669" size={14} />
                        </Pressable>
                        {!latestInvite ? (
                          <Pressable
                            onPress={() => setArchivingGroup(group)}
                            className="rounded-lg bg-amber-50 p-2 dark:bg-amber-500/20"
                          >
                            <Archive color="#D97706" size={14} />
                          </Pressable>
                        ) : null}
                      </View>
                    ) : null}
                  </View>

                  {group.members.length > 0 ? (
                    <View className="gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      {group.members.map((member) => (
                        <View
                          key={member.guestDetailId}
                          className="flex-row items-center justify-between gap-2"
                        >
                          <View className="flex-1">
                            <Text className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                              {member.guestName || 'Unnamed Guest'}
                              {member.city ? ` • ${member.city}` : ''}
                            </Text>
                            {member.mobileNo ? (
                              <View className="mt-0.5 flex-row items-center gap-1">
                                <Phone color="#64748B" size={10} />
                                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {member.mobileNo}
                                </Text>
                              </View>
                            ) : (
                              <Text className="text-[11px] italic text-slate-400">
                                No mobile number
                              </Text>
                            )}
                          </View>
                          <View className="flex-row items-center gap-1.5">
                            <Badge
                              label={member.source}
                              tone={getSourceBadgeTone(member.source)}
                            />
                            {group.isActive && member.mobileNo ? (
                              <Pressable
                                onPress={() =>
                                  void handleSendInvite(group, {
                                    guestName: member.guestName,
                                    mobileNo: member.mobileNo,
                                  })
                                }
                                disabled={sendInviteMutation.isPending}
                                className="rounded-lg bg-emerald-50 p-1.5 dark:bg-emerald-500/20"
                              >
                                <Send color="#059669" size={12} />
                              </Pressable>
                            ) : null}
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </ResponsiveGrid>
        )}
      </ScreenShell>

      <AppModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        placement="sheet"
        badge={activeSubEvent?.name || 'Sub-Event Invite'}
        title="Add / Import Guests"
        subtitle={activeTemplate.title}
        icon={<UserPlus color="#FBBF24" size={18} />}
      >
        <View className="gap-3">
          <SegmentedTabs
            value={sourceMode}
            onChange={handleSourceChange}
            options={[
              {
                value: 'MANUAL',
                label: 'Manual',
                icon: <User color="#64748B" size={12} />,
              },
              {
                value: 'CONTACT',
                label: 'Contacts',
                icon: <Smartphone color="#64748B" size={12} />,
              },
              {
                value: 'EXCEL',
                label: 'Excel/CSV',
                icon: <FileSpreadsheet color="#64748B" size={12} />,
              },
            ]}
          />

          {groupTypes.length > 0 ? (
            <View className="gap-1.5">
              <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Invitation Type
              </Text>
              <ChipSelector
                items={groupTypes.map((gt) => ({
                  value: gt.id,
                  label: gt.groupName,
                }))}
                selectedValue={effectiveFormGroupTypeId}
                onSelect={setFormGroupTypeId}
                accentTone="amber"
              />
            </View>
          ) : null}

          {!isIndividual ? (
            <AppInput
              label="Group Name"
              value={formGroupName}
              onChangeText={setFormGroupName}
              placeholder="e.g. Sharma Family or College Friends"
            />
          ) : null}

          {sourceMode === 'MANUAL' ? (
            <View className="gap-2">
              {(isIndividual ? manualRows.slice(0, 1) : manualRows).map(
                (row, idx) => (
                  <View
                    key={row.key}
                    className="gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700"
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center gap-1.5">
                        <Users color="#64748B" size={13} />
                        <Text className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {isIndividual ? 'Guest Details' : `Member #${idx + 1}`}
                        </Text>
                      </View>
                      {!isIndividual && manualRows.length > 1 ? (
                        <Pressable
                          onPress={() =>
                            setManualRows((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                        >
                          <Trash2 color="#E11D48" size={14} />
                        </Pressable>
                      ) : null}
                    </View>
                    <AppInput
                      label="Full Name"
                      required
                      value={row.name}
                      onChangeText={(val) =>
                        setManualRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, name: val } : r,
                          ),
                        )
                      }
                      placeholder="e.g. Aarav Mehta"
                    />
                    <View className="flex-row gap-2">
                      <View className="flex-1">
                        <AppInput
                          label="Mobile No"
                          required
                          value={row.mobileNo}
                          onChangeText={(val) =>
                            setManualRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, mobileNo: val } : r,
                              ),
                            )
                          }
                          keyboardType="phone-pad"
                          placeholder="+91 9876543210"
                        />
                      </View>
                      <View className="flex-1">
                        <AppInput
                          label="City"
                          value={row.city}
                          onChangeText={(val) =>
                            setManualRows((prev) =>
                              prev.map((r, i) =>
                                i === idx ? { ...r, city: val } : r,
                              ),
                            )
                          }
                          placeholder="Ahmedabad"
                        />
                      </View>
                    </View>
                  </View>
                ),
              )}
              {!isIndividual ? (
                <Pressable
                  onPress={() =>
                    setManualRows((prev) => [
                      ...prev,
                      makeDraftRow(prev.length + 1),
                    ])
                  }
                  className="flex-row items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2.5 dark:border-slate-600"
                >
                  <Plus color="#1B365D" size={14} />
                  <Text className="text-xs font-semibold text-navy-700 dark:text-slate-200">
                    Add Another Member
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {sourceMode === 'CONTACT' ? (
            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Mobile number is required for WhatsApp invites
                </Text>
                <Pressable onPress={() => void loadDeviceContacts()}>
                  <Text className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    Refresh
                  </Text>
                </Pressable>
              </View>

              {selectedDeviceContacts.length > 0 ? (
                <View className="flex-row flex-wrap gap-1.5">
                  {selectedDeviceContacts.map((contact) => (
                    <Pressable
                      key={contact.id}
                      onPress={() => toggleContactSelection(contact.id)}
                      className="flex-row items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 dark:border-emerald-500/40 dark:bg-emerald-500/20"
                    >
                      <Text className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
                        {contact.name}
                      </Text>
                      <X color="#059669" size={11} />
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <View className="gap-1">
                <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Search & Select Phone Contact
                </Text>
                <View className="flex-row items-center rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800">
                  <TextInput
                    value={contactSearch}
                    onFocus={() => setContactDropdownOpen(true)}
                    onChangeText={(val) => {
                      setContactSearch(val);
                      if (!contactDropdownOpen) setContactDropdownOpen(true);
                    }}
                    placeholder="Type name or mobile number..."
                    placeholderTextColor="#94A3B8"
                    className="flex-1 py-2.5 text-xs text-slate-900 dark:text-white"
                  />
                  {contactSearch.length > 0 ? (
                    <Pressable
                      onPress={() => setContactSearch('')}
                      className="p-1"
                    >
                      <X color="#64748B" size={14} />
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => setContactDropdownOpen((prev) => !prev)}
                    className="p-1"
                  >
                    {contactDropdownOpen ? (
                      <ChevronUp color="#64748B" size={16} />
                    ) : (
                      <ChevronDown color="#64748B" size={16} />
                    )}
                  </Pressable>
                </View>

                {contactDropdownOpen ? (
                  <View className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                    {loadingContacts ? (
                      <View className="items-center py-4">
                        <ActivityIndicator size="small" color="#1B365D" />
                      </View>
                    ) : contactsError ? (
                      <Text className="px-3 py-4 text-center text-xs text-amber-600 dark:text-amber-400">
                        {contactsError}
                      </Text>
                    ) : filteredDeviceContacts.length === 0 ? (
                      <Text className="px-3 py-4 text-center text-xs text-slate-500">
                        No matching phone contacts. Tap Refresh to reload.
                      </Text>
                    ) : (
                      <ScrollView
                        nestedScrollEnabled
                        className="max-h-56"
                        keyboardShouldPersistTaps="handled"
                      >
                        {filteredDeviceContacts.slice(0, 60).map((contact) => {
                          const hasMobile = contact.mobileNo.trim().length > 0;
                          const checked =
                            hasMobile && selectedContactIds.has(contact.id);
                          return (
                            <Pressable
                              key={contact.id}
                              disabled={!hasMobile}
                              onPress={() => {
                                toggleContactSelection(contact.id);
                                if (isIndividual) {
                                  setContactDropdownOpen(false);
                                }
                              }}
                              className={`flex-row items-center justify-between border-b border-slate-100 px-3 py-2.5 dark:border-slate-800 ${
                                !hasMobile
                                  ? 'bg-slate-50 opacity-60 dark:bg-slate-800/40'
                                  : checked
                                    ? 'bg-emerald-50 dark:bg-emerald-500/20'
                                    : ''
                              }`}
                            >
                              <View className="flex-1 pr-2">
                                <Text className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                                  {contact.name}
                                </Text>
                                <Text className="text-[11px] text-slate-500">
                                  {hasMobile
                                    ? contact.mobileNo
                                    : 'No mobile (skipped for WhatsApp)'}
                                </Text>
                              </View>
                              <Badge
                                label={
                                  !hasMobile
                                    ? 'No Mobile'
                                    : checked
                                      ? 'Selected'
                                      : 'Select'
                                }
                                tone={
                                  !hasMobile
                                    ? 'amber'
                                    : checked
                                      ? 'emerald'
                                      : 'navy'
                                }
                              />
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    )}
                  </View>
                ) : null}
              </View>

              <Text className="text-[11px] text-slate-500">
                {selectedContactIds.size} contact(s) selected
              </Text>
            </View>
          ) : null}

          {sourceMode === 'EXCEL' ? (
            <View className="gap-3">
              {/* Formatted Template Download */}
              <View className="gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
                <Text className="text-[11px] font-bold text-indigo-800 dark:text-indigo-200">
                  Formatted Template (Name, Mobile, City)
                </Text>
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={() => void handleDownloadTemplate('xlsx')}
                    className="flex-1 flex-row items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2"
                  >
                    <Download color="#FFFFFF" size={13} />
                    <Text className="text-xs font-semibold text-white">
                      Excel (.xlsx)
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void handleDownloadTemplate('csv')}
                    className="flex-1 flex-row items-center justify-center gap-1.5 rounded-lg border border-indigo-400 bg-white px-3 py-2 dark:bg-slate-800"
                  >
                    <Download color="#4F46E5" size={13} />
                    <Text className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      CSV (.csv)
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* Pick File (.xlsx, .xls, .csv) */}
              <Pressable
                onPress={() => void handlePickSpreadsheet()}
                disabled={sheetLoading}
                className="flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-400 bg-white py-3 dark:border-indigo-500/50 dark:bg-slate-800"
              >
                {sheetLoading ? (
                  <ActivityIndicator size="small" color="#4F46E5" />
                ) : (
                  <Upload color="#4F46E5" size={15} />
                )}
                <Text className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  Pick Excel / CSV / Sheet File
                </Text>
              </Pressable>

              {/* Google Sheet Link */}
              <View className="gap-1.5">
                <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Or Import from Google Sheet Link
                </Text>
                <View className="flex-row gap-2">
                  <View className="flex-1 flex-row items-center rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800">
                    <Link2 color="#64748B" size={13} />
                    <TextInput
                      value={googleSheetUrl}
                      onChangeText={setGoogleSheetUrl}
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="none"
                      autoCorrect={false}
                      className="ml-2 flex-1 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </View>
                  <Pressable
                    onPress={() => void handleLoadGoogleSheet()}
                    disabled={sheetLoading}
                    className="items-center justify-center rounded-xl bg-emerald-600 px-3.5"
                  >
                    <Text className="text-xs font-bold text-white">Fetch</Text>
                  </Pressable>
                </View>
              </View>

              {/* Loaded file summary */}
              {importedSheet ? (
                <View className="flex-row items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 dark:border-emerald-500/40 dark:bg-emerald-500/15">
                  <Text className="flex-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    Loaded: {importedSheet.fileName ?? 'Spreadsheet'} (
                    {importedSheet.valid.length} valid)
                  </Text>
                  <Pressable
                    onPress={() => setImportedSheet(null)}
                    className="p-1"
                  >
                    <X color="#059669" size={14} />
                  </Pressable>
                </View>
              ) : (
                <View className="gap-1.5">
                  <Text className="text-[11px] text-slate-600 dark:text-slate-300">
                    Or paste rows (Name, Mobile, City — Mobile is mandatory):
                  </Text>
                  <TextInput
                    multiline
                    numberOfLines={4}
                    value={excelText}
                    onChangeText={setExcelText}
                    placeholder={
                      'Aarav Mehta, 9876543210, Ahmedabad\nPriya Shah, 9123456789, Surat'
                    }
                    placeholderTextColor="#94A3B8"
                    className="min-h-[96px] rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    textAlignVertical="top"
                  />
                </View>
              )}

              <Text className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                {parsedExcelMembers.length} valid row(s) ready
                {excelMissingMobile > 0
                  ? ` • ${excelMissingMobile} skipped (missing mobile)`
                  : ''}
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => void handleSave()}
            disabled={createGroupMutation.isPending}
            className="items-center rounded-xl bg-navy-700 py-3"
          >
            <Text className="text-sm font-bold text-white">
              {createGroupMutation.isPending ? 'Saving...' : 'Save Guest Group'}
            </Text>
          </Pressable>
        </View>
      </AppModal>

      <ConfirmDeleteModal
        visible={Boolean(archivingGroup)}
        title="Archive Guest Group?"
        headline={archivingGroup?.groupName ?? 'Guest Group'}
        description={`"${archivingGroup?.groupName ?? ''}" will be archived (IS_ACTIVE = false) and hidden from active invites.`}
        confirmLabel="Archive"
        loading={archiveGroupMutation.isPending}
        onClose={() => setArchivingGroup(null)}
        onConfirm={() => void handleConfirmArchive()}
      />
    </>
  );
}
