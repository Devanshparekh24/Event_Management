import { router } from 'expo-router';
import {
  AlertTriangle,
  BookUser,
  Pencil,
  Phone,
  ScanLine,
  Trash2,
  UserPlus,
} from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import {
  AppButton,
  AppModal,
  Badge,
  EmptyState,
  InfoRow,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { ContactImportModal } from '@/components/guest/ContactImportModal';
import { GuestMemberForm } from '@/components/guest/GuestMemberForm';
import { useThemeControl } from '@/context/theme-context';
import {
  useActiveHousehold,
  useAddHouseholdGuestsMutation,
  useDeleteHouseholdGuestMutation,
  useUpdateHouseholdGuestMutation,
} from '@/hooks/queries/use-guest-queries';
import type { GuestMemberInput } from '@/schemas/guest.schema';
import type { HouseholdMemberDraft } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type { GuestMember } from '@/types/models';

export default function GuestDocumentsScreen() {
  const { activeHousehold } = useActiveHousehold();
  const { isDark } = useThemeControl();
  const addGuestsMutation = useAddHouseholdGuestsMutation();
  const updateGuestMutation = useUpdateHouseholdGuestMutation();
  const deleteGuestMutation = useDeleteHouseholdGuestMutation();
  const showToast = useAppStore((s) => s.showToast);

  const [guestModal, setGuestModal] = useState<
    | null
    | { mode: 'create' }
    | { mode: 'edit'; member: GuestMember; index: number }
  >(null);
  const [showContactImport, setShowContactImport] = useState(false);
  const [deletingGuest, setDeletingGuest] = useState<{
    member: GuestMember;
    index: number;
  } | null>(null);

  const isEditing = guestModal?.mode === 'edit';
  const isSavingGuest =
    addGuestsMutation.isPending || updateGuestMutation.isPending;

  const handleSaveGuest = async (draft: GuestMemberInput) => {
    if (guestModal?.mode === 'edit') {
      await updateGuestMutation.mutateAsync({
        hhId: activeHousehold.id,
        memberIndex: guestModal.index,
        updates: draft,
      });
      setGuestModal(null);
      showToast(`Updated guest "${draft.name}".`);
      return;
    }

    await addGuestsMutation.mutateAsync({
      hhId: activeHousehold.id,
      guests: [draft],
    });
    setGuestModal(null);
    showToast(`Added "${draft.name}" to ${activeHousehold.groupName}!`);
  };

  const handleImportGuests = async (importedGuests: HouseholdMemberDraft[]) => {
    await addGuestsMutation.mutateAsync({
      hhId: activeHousehold.id,
      guests: importedGuests,
    });
    setShowContactImport(false);
    showToast(
      `Imported ${importedGuests.length} ${
        importedGuests.length === 1 ? 'guest' : 'guests'
      } from contacts!`,
    );
  };

  const handleConfirmDelete = async () => {
    if (!deletingGuest) return;
    const { member, index } = deletingGuest;
    await deleteGuestMutation.mutateAsync({
      hhId: activeHousehold.id,
      memberIndex: index,
    });
    setDeletingGuest(null);
    showToast(`Removed "${member.name}" from guest list.`, 'amber');
  };

  return (
    <>
      <ScreenShell
        showBack
        badge="Tickets & Guests"
        subtitle={activeHousehold.groupName}
        title="Travel, Guests & Gov IDs"
      >
        <SectionCard className="gap-2.5">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              Travel Tickets (AI OCR)
            </Text>
            <AppButton
              label="Upload Ticket PDF"
              onPress={() =>
                router.push({
                  pathname: '/modals/ocr-scan',
                  params: { hhId: activeHousehold.id, docType: 'TICKET' },
                })
              }
              variant="accent"
              size="sm"
              fullWidth={false}
            />
          </View>

          <View className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 gap-1.5">
            <InfoRow
              label="Outbound:"
              value={
                activeHousehold.outboundTicket
                  ? `${activeHousehold.outboundTicket.pnr} • ${activeHousehold.outboundTicket.status}`
                  : 'Pending'
              }
              tone="emerald"
            />
            <InfoRow
              label="Return:"
              value={
                activeHousehold.returnTicket
                  ? `${activeHousehold.returnTicket.pnr} • ${activeHousehold.returnTicket.status}`
                  : 'Missing — Tap Upload'
              }
              tone={activeHousehold.returnTicket ? 'emerald' : 'rose'}
            />
          </View>
        </SectionCard>

        <SectionCard className="gap-3">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
                  Guest Members & Gov IDs
                </Text>
                <Badge
                  label={`${activeHousehold.members.length} Pax`}
                  tone="navy"
                  className="rounded-full"
                />
              </View>
              <Text className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                AES-256 masked IDs • Auto-purged 15 days post-event
              </Text>
            </View>
            <AppButton
              label="Scan ID"
              onPress={() =>
                router.push({
                  pathname: '/modals/ocr-scan',
                  params: { hhId: activeHousehold.id, docType: 'ID_CARD' },
                })
              }
              variant="subtle"
              size="sm"
              fullWidth={false}
              leftIcon={
                <ScanLine color={isDark ? '#E2E8F0' : '#1B365D'} size={12} />
              }
            />
          </View>

          <View className="flex-row gap-2">
            <AppButton
              label="Add Manually"
              onPress={() => setGuestModal({ mode: 'create' })}
              variant="primary"
              size="sm"
              fullWidth={false}
              leftIcon={<UserPlus color="#FFFFFF" size={13} />}
              className="flex-1"
            />
            <AppButton
              label="Import Contacts"
              onPress={() => setShowContactImport(true)}
              variant="accent"
              size="sm"
              fullWidth={false}
              leftIcon={<BookUser color="#0F213E" size={13} />}
              className="flex-1"
            />
          </View>

          {activeHousehold.members.length === 0 ? (
            <EmptyState
              title="No Guests Added Yet"
              subtitle="Add guests manually or import contacts from your phone book."
              actionLabel="Add First Guest"
              onAction={() => setGuestModal({ mode: 'create' })}
            />
          ) : (
            <View className="gap-2">
              {activeHousehold.members.map((m, index) => (
                <View
                  key={m.id || `${m.name}-${index}`}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 gap-2"
                >
                  <View className="flex-row items-start justify-between gap-2">
                    <View className="flex-1 gap-0.5">
                      <Text className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {m.name}
                      </Text>
                      <Text className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        Age {m.age} • {m.gender} • {m.diet}
                      </Text>
                      {m.phone ? (
                        <View className="flex-row items-center gap-1 mt-0.5">
                          <Phone color="#94A3B8" size={10} />
                          <Text className="text-[10.5px] font-semibold text-slate-600 dark:text-slate-300">
                            {m.phone}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Badge
                      label={m.idMasked || 'Pending ID'}
                      tone={m.idMasked ? 'emerald' : 'rose'}
                    />
                  </View>

                  <View className="flex-row items-center justify-end gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                    <TouchableRipple
                      borderless
                      onPress={() =>
                        setGuestModal({ mode: 'edit', member: m, index })
                      }
                      rippleColor={
                        isDark
                          ? 'rgba(255,255,255,0.14)'
                          : 'rgba(27,54,93,0.12)'
                      }
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${m.name}`}
                      className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden"
                    >
                      <View className="flex-row items-center gap-1">
                        <Pencil
                          color={isDark ? '#E2E8F0' : '#1B365D'}
                          size={12}
                        />
                        <Text className="text-[10.5px] font-bold text-navy-900 dark:text-slate-200">
                          Edit
                        </Text>
                      </View>
                    </TouchableRipple>

                    <TouchableRipple
                      borderless
                      onPress={() => setDeletingGuest({ member: m, index })}
                      rippleColor="rgba(225,29,72,0.16)"
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${m.name}`}
                      className="px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 overflow-hidden"
                    >
                      <View className="flex-row items-center gap-1">
                        <Trash2
                          color={isDark ? '#FB7185' : '#E11D48'}
                          size={12}
                        />
                        <Text className="text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                          Delete
                        </Text>
                      </View>
                    </TouchableRipple>
                  </View>
                </View>
              ))}
            </View>
          )}
        </SectionCard>
      </ScreenShell>

      <AppModal
        visible={Boolean(guestModal)}
        onClose={() => setGuestModal(null)}
        placement="sheet"
        badge={activeHousehold.groupName}
        title={isEditing ? 'Edit Guest Member' : 'Add Guest Manually'}
        subtitle={
          guestModal?.mode === 'edit'
            ? guestModal.member.name
            : 'Details sync with Catering & Gov ID readiness'
        }
        icon={
          isEditing ? (
            <Pencil color="#FBBF24" size={17} />
          ) : (
            <UserPlus color="#FBBF24" size={18} />
          )
        }
      >
        {guestModal ? (
          <GuestMemberForm
            key={
              guestModal.mode === 'edit'
                ? guestModal.member.id || `idx-${guestModal.index}`
                : 'create'
            }
            initialValues={
              guestModal.mode === 'edit' ? guestModal.member : null
            }
            loading={isSavingGuest}
            onCancel={() => setGuestModal(null)}
            onSubmit={handleSaveGuest}
          />
        ) : null}
      </AppModal>

      <ContactImportModal
        visible={showContactImport}
        onClose={() => setShowContactImport(false)}
        loading={addGuestsMutation.isPending}
        onImportGuests={handleImportGuests}
        onFallbackManual={() => {
          setShowContactImport(false);
          setGuestModal({ mode: 'create' });
        }}
      />

      <AppModal
        visible={Boolean(deletingGuest)}
        onClose={() => setDeletingGuest(null)}
        placement="sheet"
        badge="Confirm Removal"
        title="Remove Guest?"
        subtitle={activeHousehold.groupName}
        icon={<AlertTriangle color="#FB7185" size={18} />}
        footer={
          <View className="flex-row gap-2">
            <AppButton
              label="Cancel"
              variant="outline"
              size="md"
              fullWidth={false}
              disabled={deleteGuestMutation.isPending}
              onPress={() => setDeletingGuest(null)}
              className="flex-1"
            />
            <AppButton
              label="Delete Guest"
              variant="danger"
              size="md"
              fullWidth={false}
              loading={deleteGuestMutation.isPending}
              leftIcon={<Trash2 color="#FFFFFF" size={14} />}
              onPress={handleConfirmDelete}
              className="flex-1"
            />
          </View>
        }
      >
        {deletingGuest ? (
          <View className="gap-2">
            <Text className="text-xs font-bold text-slate-900 dark:text-white">
              Remove &ldquo;{deletingGuest.member.name}&rdquo;?
            </Text>
            <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">
              This will update {activeHousehold.groupName}&rsquo;s Pax count and
              synced catering headcount.
            </Text>
          </View>
        ) : null}
      </AppModal>
    </>
  );
}
