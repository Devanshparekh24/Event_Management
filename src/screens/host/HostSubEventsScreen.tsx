import {
  AlertTriangle,
  CalendarPlus,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { TouchableRipple } from 'react-native-paper';

import {
  AppButton,
  AppModal,
  EmptyState,
  ResponsiveGrid,
  ScreenShell,
} from '@/components/common';
import { SubEventCard } from '@/components/host/SubEventCard';
import { SubEventForm } from '@/components/host/SubEventForm';
import {
  useActiveEvent,
  useAddSubEventMutation,
  useDeleteSubEventMutation,
  useUpdateSubEventMutation,
} from '@/hooks/queries/use-event-queries';
import { useHouseholdsQuery } from '@/hooks/queries/use-guest-queries';
import type { SubEventInput } from '@/schemas/event.schema';
import { useAppStore } from '@/store/use-app-store';
import type { SubEvent } from '@/types/models';
import { formatLakhs } from '@/utils/formatters';

export default function HostSubEventsScreen() {
  const { activeTemplate, eventTemplateKey } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const addSubEventMutation = useAddSubEventMutation();
  const updateSubEventMutation = useUpdateSubEventMutation();
  const deleteSubEventMutation = useDeleteSubEventMutation();
  const catererDate = useAppStore((s) => s.catererDate);
  const setCatererDate = useAppStore((s) => s.setCatererDate);
  const setCatererMeal = useAppStore((s) => s.setCatererMeal);
  const showToast = useAppStore((s) => s.showToast);

  const [formModal, setFormModal] = useState<
    null | { mode: 'create' } | { mode: 'edit'; subEvent: SubEvent }
  >(null);
  const [deletingSubEvent, setDeletingSubEvent] = useState<SubEvent | null>(
    null,
  );

  const isEditing = formModal?.mode === 'edit';
  const isSaving =
    addSubEventMutation.isPending || updateSubEventMutation.isPending;

  const totalBudget = activeTemplate.subEvents.reduce(
    (sum, se) =>
      sum +
      (se.serviceBudgets || []).reduce(
        (s, b) => s + (Number(b.amount) || 0),
        0,
      ),
    0,
  );

  const handleSaveSubEvent = async (draft: SubEventInput) => {
    if (formModal?.mode === 'edit') {
      await updateSubEventMutation.mutateAsync({
        typeKey: eventTemplateKey,
        subEventId: formModal.subEvent.id,
        updates: draft,
      });
      setFormModal(null);
      showToast(`Updated "${draft.name}"!`);
      return;
    }

    const res = await addSubEventMutation.mutateAsync({
      typeKey: eventTemplateKey,
      subEvent: draft,
    });
    setCatererDate(res.created.date);
    setCatererMeal(res.created.meals[0]);
    setFormModal(null);
    showToast(`Added "${res.created.name}" & synced Caterer + RSVPs!`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubEvent) return;
    const target = deletingSubEvent;
    const res = await deleteSubEventMutation.mutateAsync({
      typeKey: eventTemplateKey,
      subEventId: target.id,
    });
    const remaining = res.eventTemplates[eventTemplateKey]?.subEvents || [];
    if (catererDate === target.date) {
      setCatererDate(remaining[0]?.date || '');
      setCatererMeal(remaining[0]?.meals?.[0] || 'Dinner');
    }
    setDeletingSubEvent(null);
    showToast(`Deleted "${target.name}".`, 'amber');
  };

  return (
    <>
      <ScreenShell
        showBack
        badge={`Budget ${formatLakhs(totalBudget)}`}
        subtitle={activeTemplate.dates}
        title={activeTemplate.title}
        rightSlot={
          <TouchableRipple
            borderless
            onPress={() => setFormModal({ mode: 'create' })}
            rippleColor="rgba(15, 33, 62, 0.16)"
            className="bg-amber-500 px-3 py-1.5 rounded-full overflow-hidden"
          >
            <View className="flex-row items-center gap-1">
              <Plus color="#0F213E" size={12} strokeWidth={2.75} />
              <Text className="text-navy-950 font-extrabold text-[10.5px]">
                Add Sub-Event
              </Text>
            </View>
          </TouchableRipple>
        }
      >
        {activeTemplate.subEvents.length === 0 ? (
          <EmptyState
            title="No Sub-Events Scheduled"
            subtitle="Add your first ceremony or celebration session to unlock RSVP & caterer counts."
            actionLabel="Add Sub-Event"
            onAction={() => setFormModal({ mode: 'create' })}
          />
        ) : (
          <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
            {activeTemplate.subEvents.map((se, idx) => {
              const rsvpPax = households.reduce(
                (sum, hh) => sum + (hh.subEventRsvps[se.id] ? hh.paxCount : 0),
                0,
              );
              const displayedPax =
                typeof se.expectedPax === 'number' ? se.expectedPax : rsvpPax;
              return (
                <SubEventCard
                  key={se.id}
                  subEvent={se}
                  index={idx}
                  venueFallback={activeTemplate.venue}
                  attendingPax={displayedPax}
                  onEdit={() => setFormModal({ mode: 'edit', subEvent: se })}
                  onDelete={() => setDeletingSubEvent(se)}
                />
              );
            })}
          </ResponsiveGrid>
        )}
      </ScreenShell>

      <AppModal
        visible={Boolean(formModal)}
        onClose={() => setFormModal(null)}
        placement="sheet"
        badge="Sub-Event Blueprint"
        title={isEditing ? 'Edit Sub-Event' : 'Add Sub-Event'}
        subtitle={activeTemplate.title}
        icon={
          isEditing ? (
            <Pencil color="#FBBF24" size={17} />
          ) : (
            <CalendarPlus color="#FBBF24" size={18} />
          )
        }
      >
        {formModal ? (
          <SubEventForm
            key={formModal.mode === 'edit' ? formModal.subEvent.id : 'create'}
            initialValues={
              formModal.mode === 'edit' ? formModal.subEvent : null
            }
            venueFallback={activeTemplate.venue}
            embedded
            loading={isSaving}
            onCancel={() => setFormModal(null)}
            onSubmit={handleSaveSubEvent}
          />
        ) : null}
      </AppModal>

      <AppModal
        visible={Boolean(deletingSubEvent)}
        onClose={() => setDeletingSubEvent(null)}
        placement="sheet"
        badge="Confirm Removal"
        title="Delete Sub-Event?"
        subtitle={activeTemplate.title}
        icon={<AlertTriangle color="#FB7185" size={18} />}
        footer={
          <View className="flex-row gap-2">
            <AppButton
              label="Cancel"
              variant="outline"
              size="md"
              fullWidth={false}
              disabled={deleteSubEventMutation.isPending}
              onPress={() => setDeletingSubEvent(null)}
              className="flex-1"
            />
            <AppButton
              label="Delete"
              variant="danger"
              size="md"
              fullWidth={false}
              loading={deleteSubEventMutation.isPending}
              leftIcon={<Trash2 color="#FFFFFF" size={14} />}
              onPress={handleConfirmDelete}
              className="flex-1"
            />
          </View>
        }
      >
        {deletingSubEvent ? (
          <View className="gap-2">
            <Text className="text-xs font-bold text-slate-900 dark:text-white">
              Remove &ldquo;{deletingSubEvent.name}&rdquo;?
            </Text>
            <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">
              Scheduled for {deletingSubEvent.date} at {deletingSubEvent.time}.
              Its guest RSVP entries and budget slot will be removed from this
              event.
            </Text>
          </View>
        ) : null}
      </AppModal>
    </>
  );
}
