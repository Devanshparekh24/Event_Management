import { Pencil, UserPlus } from 'lucide-react-native';
import { useMemo, useState } from 'react';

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
import { AddHouseholdForm } from '@/components/host/AddHouseholdForm';
import { HouseholdCard } from '@/components/host/HouseholdCard';
import { INVITATION_TYPES } from '@/constants/categories';
import { useActiveEvent } from '@/hooks/queries/use-event-queries';
import {
  useAddHouseholdMutation,
  useDeleteHouseholdMutation,
  useHouseholdsQuery,
  useUpdateHouseholdMutation,
} from '@/hooks/queries/use-guest-queries';
import type { HouseholdInput } from '@/schemas/guest.schema';
import { useAppStore } from '@/store/use-app-store';
import type { GuestType, Household, InvitationType } from '@/types/models';

type GuestModeFilter = 'ALL' | GuestType;
type RelationFilter = 'All' | InvitationType;

export default function HostGuestsScreen() {
  const { activeTemplate } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const addHouseholdMutation = useAddHouseholdMutation();
  const updateHouseholdMutation = useUpdateHouseholdMutation();
  const deleteHouseholdMutation = useDeleteHouseholdMutation();
  const showToast = useAppStore((s) => s.showToast);

  const [formModal, setFormModal] = useState<
    null | { mode: 'create' } | { mode: 'edit'; household: Household }
  >(null);
  const [deletingHousehold, setDeletingHousehold] =
    useState<Household | null>(null);
  const [guestModeFilter, setGuestModeFilter] =
    useState<GuestModeFilter>('ALL');
  const [selectedType, setSelectedType] = useState<RelationFilter>('All');

  const isEditing = formModal?.mode === 'edit';
  const isSaving =
    addHouseholdMutation.isPending || updateHouseholdMutation.isPending;

  const guestModeOptions = useMemo(() => {
    const indCount = households.filter(
      (hh) => hh.guestType === 'INDIVIDUAL',
    ).length;
    const famCount = households.filter(
      (hh) => (hh.guestType || 'FAMILY_GROUP') === 'FAMILY_GROUP',
    ).length;
    const frdCount = households.filter(
      (hh) => hh.guestType === 'FRIEND_GROUP',
    ).length;

    return [
      { value: 'ALL' as const, label: `All (${households.length})` },
      { value: 'INDIVIDUAL' as const, label: `Solo (${indCount})` },
      { value: 'FAMILY_GROUP' as const, label: `Family (${famCount})` },
      { value: 'FRIEND_GROUP' as const, label: `Friends (${frdCount})` },
    ];
  }, [households]);

  const filterItems: { value: RelationFilter; label: string }[] = useMemo(
    () => [
      { value: 'All', label: 'All Relations' },
      ...INVITATION_TYPES.map((type) => ({
        value: type,
        label: `${type} (${
          households.filter((hh) => {
            const hhMode = hh.guestType || 'FAMILY_GROUP';
            const matchesMode =
              guestModeFilter === 'ALL' || hhMode === guestModeFilter;
            return matchesMode && (hh.invitationType || 'Family') === type;
          }).length
        })`,
      })),
    ],
    [households, guestModeFilter],
  );

  const filteredHouseholds = useMemo(() => {
    return households.filter((hh) => {
      const hhMode = hh.guestType || 'FAMILY_GROUP';
      const modeMatches =
        guestModeFilter === 'ALL' || hhMode === guestModeFilter;
      const typeMatches =
        selectedType === 'All' ||
        (hh.invitationType || 'Family') === selectedType;
      return modeMatches && typeMatches;
    });
  }, [households, guestModeFilter, selectedType]);

  const handleSaveInvite = async (draft: HouseholdInput) => {
    const labelName =
      draft.guestType === 'INDIVIDUAL' ? draft.guestName : draft.groupName;
    const typeSummary =
      draft.invitationType === 'Other' && draft.invitationNote
        ? `${draft.invitationType}: ${draft.invitationNote}`
        : draft.invitationType;

    if (formModal?.mode === 'edit') {
      await updateHouseholdMutation.mutateAsync({
        hhId: formModal.household.id,
        updates: draft,
      });
      setFormModal(null);
      showToast(`Updated ${labelName} (${typeSummary})!`);
      return;
    }

    await addHouseholdMutation.mutateAsync(draft);
    setFormModal(null);
    showToast(`Added ${labelName} (${typeSummary})!`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingHousehold) return;
    const target = deletingHousehold;
    await deleteHouseholdMutation.mutateAsync(target.id);
    setDeletingHousehold(null);
    showToast(`Removed "${target.groupName}".`, 'amber');
  };

  return (
    <>
      <ScreenShell
        showBack
        badge={`${households.length} Invites`}
        subtitle={activeTemplate.title}
        title="Guests, Groups & Deep-Link Invites"
        rightSlot={
          <HeaderActionPill
            label="Add Guest"
            icon={<UserPlus color="#0F213E" size={12} strokeWidth={2.5} />}
            onPress={() => setFormModal({ mode: 'create' })}
          />
        }
      >
        <SegmentedTabs
          value={guestModeFilter}
          onChange={setGuestModeFilter}
          options={guestModeOptions}
        />

        <ChipSelector
          items={filterItems}
          selectedValue={selectedType}
          onSelect={setSelectedType}
          accentTone="amber"
        />

        {filteredHouseholds.length === 0 ? (
          <EmptyState
            title="No Matching Guests or Groups"
            subtitle="Add an Individual, Family Group, or Friend Group invite under this filter."
            actionLabel="Add Guest / Group"
            onAction={() => setFormModal({ mode: 'create' })}
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {filteredHouseholds.map((hh) => (
              <HouseholdCard
                key={hh.id}
                household={hh}
                onEdit={() => setFormModal({ mode: 'edit', household: hh })}
                onDelete={() => setDeletingHousehold(hh)}
              />
            ))}
          </ResponsiveGrid>
        )}
      </ScreenShell>

      <AppModal
        visible={Boolean(formModal)}
        onClose={() => setFormModal(null)}
        placement="sheet"
        badge="3 Invite Modes"
        title={isEditing ? 'Edit Guest / Group' : 'Add Guest, Family or Friends'}
        subtitle={
          formModal?.mode === 'edit'
            ? formModal.household.groupName
            : activeTemplate.title
        }
        icon={
          isEditing ? (
            <Pencil color="#FBBF24" size={17} />
          ) : (
            <UserPlus color="#FBBF24" size={18} />
          )
        }
      >
        {formModal ? (
          <AddHouseholdForm
            key={
              formModal.mode === 'edit' ? formModal.household.id : 'create'
            }
            initialValues={
              formModal.mode === 'edit' ? formModal.household : null
            }
            loading={isSaving}
            onCancel={() => setFormModal(null)}
            onSubmit={handleSaveInvite}
          />
        ) : null}
      </AppModal>

      <ConfirmDeleteModal
        visible={Boolean(deletingHousehold)}
        onClose={() => setDeletingHousehold(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Invite?"
        subtitle={activeTemplate.title}
        headline={
          deletingHousehold
            ? `Remove "${deletingHousehold.groupName}"?`
            : ''
        }
        description={
          deletingHousehold
            ? `All ${deletingHousehold.paxCount} Pax, member records, and any assigned hotel room links will be cleared.`
            : ''
        }
        loading={deleteHouseholdMutation.isPending}
      />
    </>
  );
}
