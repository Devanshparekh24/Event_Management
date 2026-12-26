import {
  Contact,
  ContactField,
  ContactsSortOrder,
  requestPermissionsAsync,
} from 'expo-contacts';
import {
  BookUser,
  Check,
  Phone,
  RefreshCw,
  Search,
  UserPlus,
} from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Text,
  View,
} from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import { AppModal } from '@/components/common/AppModal';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { useThemeControl } from '@/context/theme-context';
import { handleError, type HouseholdMemberDraft } from '@/services/utsav-api';
import type { DietType } from '@/types/models';

const DIET_OPTIONS: DietType[] = ['Regular Veg', 'Jain', 'Non-Veg'];

interface FormattedContact {
  id: string;
  name: string;
  phone: string;
}

interface RawContactShape {
  id?: string;
  fullName?: string | null;
  givenName?: string | null;
  familyName?: string | null;
  phones?: { number?: string | null }[] | null;
}

interface WebNavigatorWithContacts extends Navigator {
  contacts?: {
    select?: (
      properties: string[],
      options?: { multiple?: boolean },
    ) => Promise<{ name?: string[]; tel?: string[] }[]>;
  };
}

function formatContactDetails(
  raw: RawContactShape | null | undefined,
  fallbackIndex = 0,
): FormattedContact {
  const fullName =
    raw?.fullName?.trim() ||
    [raw?.givenName, raw?.familyName].filter(Boolean).join(' ').trim() ||
    'Unnamed Contact';
  const primaryPhone =
    raw?.phones?.find((p) => p?.number)?.number?.trim() || '';

  return {
    id: raw?.id || `contact-${fallbackIndex}-${fullName}`,
    name: fullName,
    phone: primaryPhone,
  };
}

export interface ContactImportModalProps {
  visible: boolean;
  onClose: () => void;
  onImportGuests: (guests: HouseholdMemberDraft[]) => Promise<void> | void;
  onFallbackManual?: () => void;
  loading?: boolean;
}

export function ContactImportModal({
  visible,
  onClose,
  onImportGuests,
  onFallbackManual,
  loading = false,
}: ContactImportModalProps) {
  const { isDark } = useThemeControl();
  const [contactsList, setContactsList] = useState<FormattedContact[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [defaultDiet, setDefaultDiet] = useState<DietType>('Regular Veg');
  const [fetching, setFetching] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const handleClose = useCallback(() => {
    setSearch('');
    setSelectedIds([]);
    onClose();
  }, [onClose]);

  const fetchContactsInternal = useCallback(async () => {
    const permission = await requestPermissionsAsync();
    const granted = permission?.granted || permission?.status === 'granted';

    if (!granted) {
      return {
        permissionDenied: true,
        contacts: [] as FormattedContact[],
        message:
          'Contacts permission was denied. Allow access to import guests or use Add Manually.',
      };
    }

    const details = await Contact.getAllDetails(
      [
        ContactField.FULL_NAME,
        ContactField.GIVEN_NAME,
        ContactField.FAMILY_NAME,
        ContactField.PHONES,
      ],
      {
        sortOrder: ContactsSortOrder.GivenName,
        limit: 250,
      },
    );

    const normalized = (details || [])
      .map((item, idx) => formatContactDetails(item as RawContactShape, idx))
      .filter((item) => item.name && item.name !== 'Unnamed Contact');

    return {
      permissionDenied: false,
      contacts: normalized,
      message:
        normalized.length === 0
          ? 'No contacts with names were found on this device.'
          : null,
    };
  }, []);

  const loadDeviceContacts = useCallback(async () => {
    if (Platform.OS === 'web') return;
    setFetching(true);
    setStatusMessage(null);
    setPermissionDenied(false);

    try {
      const res = await fetchContactsInternal();
      setPermissionDenied(res.permissionDenied);
      setContactsList(res.contacts);
      setStatusMessage(res.message);
    } catch (err) {
      const msg =
        'Unable to read contacts in this runtime. Try "Pick from Phone Book" or add guests manually.';
      setContactsList([]);
      setStatusMessage(msg);
      handleError(err, { context: 'ContactImport:Fetch', fallback: msg });
    } finally {
      setFetching(false);
    }
  }, [fetchContactsInternal]);

  useEffect(() => {
    if (!visible || Platform.OS === 'web') return undefined;
    let active = true;

    (async () => {
      try {
        const res = await fetchContactsInternal();
        if (!active) return;
        setPermissionDenied(res.permissionDenied);
        setContactsList(res.contacts);
        setStatusMessage(res.message);
      } catch (err) {
        if (!active) return;
        const msg =
          'Unable to read contacts in this runtime. Try "Pick from Phone Book" or add guests manually.';
        setContactsList([]);
        setStatusMessage(msg);
        handleError(err, { context: 'ContactImport:Init', fallback: msg });
      }
    })();

    return () => {
      active = false;
    };
  }, [visible, fetchContactsInternal]);

  const handleNativePicker = async () => {
    try {
      if (Platform.OS === 'web') {
        const webNav =
          typeof navigator !== 'undefined'
            ? (navigator as WebNavigatorWithContacts)
            : undefined;
        if (webNav?.contacts?.select) {
          const pickedList = await webNav.contacts.select(['name', 'tel'], {
            multiple: true,
          });
          if (pickedList?.length) {
            const formatted: HouseholdMemberDraft[] = pickedList
              .map((entry) => ({
                name: entry.name?.[0] || 'Guest',
                phone: entry.tel?.[0] || '',
                age: 30,
                gender: 'Other' as const,
                diet: defaultDiet,
                idVerified: false,
              }))
              .filter((g) => g.name.trim().length >= 2);
            if (formatted.length > 0) {
              await onImportGuests(formatted);
            }
          }
          return;
        }
        setStatusMessage(
          'Your current browser does not support Contact Picker. Use Add Manually or test on Android/iOS.',
        );
        return;
      }

      const permission = await requestPermissionsAsync();
      const granted =
        permission?.granted || permission?.status === 'granted';
      if (!granted) {
        setPermissionDenied(true);
        setStatusMessage(
          'Contacts permission is needed to open the phone book picker.',
        );
        return;
      }

      const picked = await Contact.presentPicker();
      if (!picked) return;

      const info = await picked.getDetails([
        ContactField.FULL_NAME,
        ContactField.GIVEN_NAME,
        ContactField.FAMILY_NAME,
        ContactField.PHONES,
      ]);
      const formatted = formatContactDetails({
        id: picked.id,
        ...(info as RawContactShape),
      });
      await onImportGuests([
        {
          name: formatted.name,
          phone: formatted.phone,
          age: 30,
          gender: 'Other',
          diet: defaultDiet,
          idVerified: false,
        },
      ]);
    } catch (err) {
      const msg =
        'Could not open the OS contact picker on this device. Try Add Manually.';
      setStatusMessage(msg);
      handleError(err, { context: 'ContactImport:Picker', fallback: msg });
    }
  };

  const toggleContact = (contactId: string) => {
    setSelectedIds((prev) =>
      prev.includes(contactId)
        ? prev.filter((id) => id !== contactId)
        : [...prev, contactId],
    );
  };

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contactsList;
    return contactsList.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q),
    );
  }, [contactsList, search]);

  const handleConfirmImport = async () => {
    const selectedSet = new Set(selectedIds);
    const chosen: HouseholdMemberDraft[] = contactsList
      .filter((c) => selectedSet.has(c.id))
      .map((c) => ({
        name: c.name,
        phone: c.phone,
        age: 30,
        gender: 'Other',
        diet: defaultDiet,
        idVerified: false,
      }));
    if (chosen.length === 0) return;
    await onImportGuests(chosen);
  };

  const webSupportsContacts =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as WebNavigatorWithContacts).contacts?.select);

  return (
    <AppModal
      visible={visible}
      onClose={handleClose}
      placement="sheet"
      scrollable={false}
      badge="Address Book"
      title="Import from Contacts"
      subtitle="Select one or more contacts to add as guests"
      icon={<BookUser color="#FBBF24" size={18} />}
      footer={
        <View className="gap-2.5">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Default Diet
            </Text>
            <ChipSelector
              items={DIET_OPTIONS}
              selectedValue={defaultDiet}
              onSelect={setDefaultDiet}
              accentTone="amber"
            />
          </View>
          <View className="flex-row gap-2">
            <AppButton
              label="Cancel"
              variant="outline"
              size="md"
              fullWidth={false}
              disabled={loading}
              onPress={handleClose}
              className="flex-1"
            />
            <AppButton
              label={
                selectedIds.length > 0
                  ? `Import (${selectedIds.length})`
                  : 'Import Selected'
              }
              variant="accent"
              size="md"
              fullWidth={false}
              disabled={selectedIds.length === 0}
              loading={loading}
              onPress={handleConfirmImport}
              className="flex-1"
            />
          </View>
        </View>
      }
    >
      <View className="gap-2.5 pb-2">
        <View className="flex-row gap-2">
          <AppButton
            label="Pick from Phone Book"
            variant="subtle"
            size="sm"
            fullWidth={false}
            leftIcon={
              <BookUser color={isDark ? '#E2E8F0' : '#1B365D'} size={13} />
            }
            onPress={handleNativePicker}
            className="flex-1"
          />
          {Platform.OS !== 'web' ? (
            <AppButton
              label={permissionDenied ? 'Retry Access' : 'Refresh'}
              variant="outline"
              size="sm"
              fullWidth={false}
              leftIcon={
                <RefreshCw color={isDark ? '#E2E8F0' : '#1B365D'} size={13} />
              }
              onPress={loadDeviceContacts}
            />
          ) : null}
        </View>

        {contactsList.length > 0 ? (
          <AppInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search contacts by name or phone..."
            leftIcon={<Search color="#94A3B8" size={14} />}
          />
        ) : null}

        {fetching ? (
          <View className="py-8 items-center justify-center gap-2">
            <ActivityIndicator
              size="small"
              color={isDark ? '#FBBF24' : '#1B365D'}
            />
            <Text className="text-xs text-slate-500 dark:text-slate-400">
              Loading device contacts...
            </Text>
          </View>
        ) : contactsList.length > 0 ? (
          <FlatList
            data={filteredContacts}
            keyExtractor={(item) => item.id}
            style={{ maxHeight: 280 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="py-6 items-center">
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  No contacts match &ldquo;{search}&rdquo;.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const checked = selectedIds.includes(item.id);
              const initial = item.name.charAt(0).toUpperCase();
              return (
                <TouchableRipple
                  borderless
                  onPress={() => toggleContact(item.id)}
                  rippleColor={
                    isDark ? 'rgba(255,255,255,0.12)' : 'rgba(27,54,93,0.08)'
                  }
                  className={`mb-1.5 rounded-2xl border overflow-hidden ${
                    checked
                      ? 'bg-navy-50/70 dark:bg-amber-500/15 border-navy-900 dark:border-amber-400'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <View className="px-3 py-2.5 flex-row items-center gap-3">
                    <View
                      className={`w-9 h-9 rounded-full items-center justify-center ${
                        checked
                          ? 'bg-navy-900 dark:bg-amber-500'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <Text
                        className={`text-xs font-extrabold ${
                          checked
                            ? 'text-white dark:text-navy-950'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {initial}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text
                        numberOfLines={1}
                        className="text-xs font-bold text-slate-900 dark:text-white"
                      >
                        {item.name}
                      </Text>
                      <View className="flex-row items-center gap-1 mt-0.5">
                        <Phone color="#94A3B8" size={10} />
                        <Text
                          numberOfLines={1}
                          className="text-[11px] text-slate-500 dark:text-slate-400"
                        >
                          {item.phone || 'No phone saved'}
                        </Text>
                      </View>
                    </View>
                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center border ${
                        checked
                          ? 'bg-emerald-600 border-emerald-600'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {checked ? <Check color="#FFFFFF" size={13} /> : null}
                    </View>
                  </View>
                </TouchableRipple>
              );
            }}
          />
        ) : (
          <View className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 items-center gap-2.5">
            <Text className="text-xs text-center leading-5 text-slate-600 dark:text-slate-300">
              {statusMessage ||
                (Platform.OS === 'web'
                  ? webSupportsContacts
                    ? 'Tap "Pick from Phone Book" above to choose contacts from your mobile browser.'
                    : 'Reading the device address book requires an Android or iOS build. Use "Add Guest Manually" below.'
                  : 'No device contacts loaded yet. Pick from your phone book or add a guest manually.')}
            </Text>
            {onFallbackManual ? (
              <AppButton
                label="Add Guest Manually"
                variant="primary"
                size="sm"
                fullWidth={false}
                leftIcon={<UserPlus color="#FFFFFF" size={13} />}
                onPress={onFallbackManual}
              />
            ) : null}
          </View>
        )}
      </View>
    </AppModal>
  );
}
