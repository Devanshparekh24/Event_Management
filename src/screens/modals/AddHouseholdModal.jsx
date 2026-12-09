import { router } from 'expo-router';
import { useState } from 'react';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ModalShell } from '@/components/ui/ModalShell';
import { useAddHouseholdMutation } from '@/hooks/queries/use-guest-queries';
import { householdSchema } from '@/schemas/guest.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export default function AddHouseholdModal() {
  const addHouseholdMutation = useAddHouseholdMutation();
  const showToast = useAppStore((s) => s.showToast);

  const [groupName, setGroupName] = useState('Jaipur Rathore Family');
  const [captain, setCaptain] = useState('Rajveer Singh Rathore');
  const [pax, setPax] = useState('2');
  const [errors, setErrors] = useState({});

  const handleSave = async () => {
    const result = validateWithZod(householdSchema, {
      groupName,
      captain,
      paxCount: pax,
    });
    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    await addHouseholdMutation.mutateAsync(result.data);
    showToast(`Added ${result.data.groupName} & sent WhatsApp magic link!`);
    router.back();
  };

  return (
    <ModalShell
      title="Import Household from Contacts"
      subtitle="Guest Group Setup"
    >
      <AppInput
        label="Household / Family Name"
        required
        value={groupName}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, groupName: undefined }));
          setGroupName(val);
        }}
        error={errors.groupName}
      />
      <AppInput
        label="Group Captain"
        required
        value={captain}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, captain: undefined }));
          setCaptain(val);
        }}
        error={errors.captain}
      />
      <AppInput
        label="Pax Count"
        required
        value={pax}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, paxCount: undefined }));
          setPax(val);
        }}
        keyboardType="number-pad"
        error={errors.paxCount}
      />
      <AppButton
        label="Create Household & Send Magic Link"
        onPress={handleSave}
        variant="primary"
        className="mt-1"
      />
    </ModalShell>
  );
}
