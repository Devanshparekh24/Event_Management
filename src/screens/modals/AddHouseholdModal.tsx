import { router } from 'expo-router';

import { AddHouseholdForm } from '@/components/host/AddHouseholdForm';
import { ModalShell } from '@/components/ui/ModalShell';
import { useAddHouseholdMutation } from '@/hooks/queries/use-guest-queries';
import type { HouseholdInput } from '@/schemas/guest.schema';
import { useAppStore } from '@/store/use-app-store';

export default function AddHouseholdModal() {
  const addHouseholdMutation = useAddHouseholdMutation();
  const showToast = useAppStore((s) => s.showToast);

  const handleSave = async (data: HouseholdInput) => {
    await addHouseholdMutation.mutateAsync(data);
    const labelName =
      data.guestType === 'INDIVIDUAL' ? data.guestName : data.groupName;
    showToast(`Added ${labelName} & sent WhatsApp magic link!`);
    router.back();
  };

  return (
    <ModalShell
      title="Add Group or Individual Guest"
      subtitle="Guest Invite Setup"
    >
      <AddHouseholdForm
        loading={addHouseholdMutation.isPending}
        onSubmit={handleSave}
      />
    </ModalShell>
  );
}
