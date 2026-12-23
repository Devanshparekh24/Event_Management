import { CalendarPlus, Pencil, Plus } from 'lucide-react-native';
import { useState } from 'react';

import {
  AppModal,
  ConfirmDeleteModal,
  EmptyState,
  HeaderActionPill,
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
import { useScreenAccess } from '@/hooks/use-screen-access';
import type { SubEventInput } from '@/schemas/event.schema';
import { handleError } from '@/services/utsav-api';
import { useAppStore } from '@/store/use-app-store';
import type { SubEvent } from '@/types/models';
import { formatLakhs } from '@/utils/formatters';

export default function HostSubEventsScreen() {
  const { activeTemplate, eventTemplateKey } = useActiveEvent();
  const { data: households = [] } = useHouseholdsQuery();
  const addSubEventMutation = useAddSubEventMutation();
  const updateSubEventMutation = useUpdateSubEventMutation();
  const deleteSubEventMutation = useDeleteSubEventMutation();
  const subEventAccess = useScreenAccess('SUB_EVENTS');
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
    try {
      if (formModal?.mode === 'edit') {
        await updateSubEventMutation.mutateAsync({
          typeKey: eventTemplateKey,
          subEventId: formModal.subEvent.id,
          updates: draft,
        });
        setFormModal(null);
        showToast(`Updated "${draft.venuePlace}"!`);
        return;
      }

      const res = await addSubEventMutation.mutateAsync({
        typeKey: eventTemplateKey,
        subEvent: draft,
      });
      setCatererDate(res.created.date || draft.eventDate);
      setCatererMeal(res.created.meals?.[0] || 'Dinner');
      setFormModal(null);
      showToast(`Added "${res.created.venueArea || draft.venuePlace}"!`);
    } catch (err) {
      handleError(err, { context: 'SaveSubEvent' });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubEvent) return;
    const target = deletingSubEvent;
    try {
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
    } catch (err) {
      handleError(err, { context: 'DeleteSubEvent' });
    }
  };

  return (
    <>
      <ScreenShell
        showBack
        badge={`Budget ${formatLakhs(totalBudget)}`}
        subtitle={activeTemplate.dates}
        title={activeTemplate.title || 'Sub-Events'}
        rightSlot={
          subEventAccess.isAdd ? (
            <HeaderActionPill
              label="Add Sub-Event"
              icon={<Plus color="#0F213E" size={12} strokeWidth={2.75} />}
              onPress={() => setFormModal({ mode: 'create' })}
            />
          ) : null
        }
      >
        {activeTemplate.subEvents.length === 0 ? (
          <EmptyState
            title="No Sub-Events Scheduled"
            subtitle="Add your first ceremony or celebration session to unlock RSVP & caterer counts."
            actionLabel={subEventAccess.isAdd ? 'Add Sub-Event' : undefined}
            onAction={
              subEventAccess.isAdd
                ? () => setFormModal({ mode: 'create' })
                : undefined
            }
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
                  onEdit={
                    subEventAccess.isEdit
                      ? () => setFormModal({ mode: 'edit', subEvent: se })
                      : undefined
                  }
                  onDelete={
                    subEventAccess.isDelete
                      ? () => setDeletingSubEvent(se)
                      : undefined
                  }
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
            eventId={
              Number(activeTemplate.eventId ?? eventTemplateKey) || undefined
            }
            venueFallback={activeTemplate.venue}
            cityFallback={activeTemplate.city}
            embedded
            loading={isSaving}
            onCancel={() => setFormModal(null)}
            onSubmit={handleSaveSubEvent}
          />
        ) : null}
      </AppModal>

      <ConfirmDeleteModal
        visible={Boolean(deletingSubEvent)}
        onClose={() => setDeletingSubEvent(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Sub-Event?"
        subtitle={activeTemplate.title}
        headline={
          deletingSubEvent ? `Remove "${deletingSubEvent.name}"?` : ''
        }
        description={
          deletingSubEvent
            ? `Scheduled for ${deletingSubEvent.date} at ${deletingSubEvent.time}. Its guest RSVP entries and budget slot will be removed from this event.`
            : ''
        }
        loading={deleteSubEventMutation.isPending}
      />
    </>
  );
}
