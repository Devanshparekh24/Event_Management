import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { type GuestMemberInput, guestMemberSchema } from '@/schemas/guest.schema';
import type { DietType, GenderType, GuestMember } from '@/types/models';
import { validateWithZod } from '@/utils/validation';

const GENDER_OPTIONS: GenderType[] = ['M', 'F', 'Other'];
const DIET_OPTIONS: DietType[] = ['Regular Veg', 'Jain', 'Non-Veg'];
const ID_STATUS_OPTIONS: { value: 'PENDING' | 'VERIFIED'; label: string }[] = [
  { value: 'PENDING', label: 'Pending ID' },
  { value: 'VERIFIED', label: 'Verified (Masked)' },
];

export interface GuestMemberFormProps {
  initialValues?: GuestMember | null;
  loading?: boolean;
  onCancel?: () => void;
  onSubmit: (data: GuestMemberInput) => void | Promise<void>;
}

export function GuestMemberForm({
  initialValues = null,
  loading = false,
  onCancel,
  onSubmit,
}: GuestMemberFormProps) {
  const isEditing = Boolean(initialValues);
  const [name, setName] = useState(initialValues?.name ?? '');
  const [phone, setPhone] = useState(initialValues?.phone ?? '');
  const [age, setAge] = useState(
    initialValues?.age !== undefined && initialValues?.age !== null
      ? String(initialValues.age)
      : '30',
  );
  const [gender, setGender] = useState<GenderType>(
    initialValues?.gender ?? 'M',
  );
  const [diet, setDiet] = useState<DietType>(
    (initialValues?.diet as DietType) ?? 'Regular Veg',
  );
  const [idStatus, setIdStatus] = useState<'PENDING' | 'VERIFIED'>(
    initialValues?.idMasked ? 'VERIFIED' : 'PENDING',
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const handleSave = () => {
    const result = validateWithZod(guestMemberSchema, {
      name,
      phone,
      age,
      gender,
      diet,
      idVerified: idStatus === 'VERIFIED',
    });

    if (!result.success) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    onSubmit(result.data);
  };

  return (
    <View className="gap-3">
      <AppInput
        label="Guest Full Name"
        required
        value={name}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, name: undefined }));
          setName(val);
        }}
        placeholder="e.g. Aarav Agarwal"
        error={errors.name}
      />

      <View className="flex-row gap-2">
        <AppInput
          label="Phone Number"
          value={phone}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, phone: undefined }));
            setPhone(val);
          }}
          placeholder="+91 98..."
          keyboardType="phone-pad"
          error={errors.phone}
          className="flex-1"
        />
        <AppInput
          label="Age"
          required
          value={age}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, age: undefined }));
            setAge(val.replace(/[^\d]/g, ''));
          }}
          placeholder="30"
          keyboardType="number-pad"
          error={errors.age}
          className="w-24"
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Gender
        </Text>
        <ChipSelector
          items={GENDER_OPTIONS}
          selectedValue={gender}
          onSelect={setGender}
          accentTone="navy"
          wrap
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Dietary Preference
        </Text>
        <ChipSelector
          items={DIET_OPTIONS}
          selectedValue={diet}
          onSelect={setDiet}
          accentTone="amber"
          wrap
        />
      </View>

      <View className="gap-1.5">
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Gov ID Verification
        </Text>
        <ChipSelector
          items={ID_STATUS_OPTIONS}
          selectedValue={idStatus}
          onSelect={setIdStatus}
          accentTone="navy"
          wrap
        />
      </View>

      <View className="flex-row gap-2 pt-1">
        {onCancel ? (
          <AppButton
            label="Cancel"
            onPress={onCancel}
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={loading}
            className="flex-1"
          />
        ) : null}
        <AppButton
          label={isEditing ? 'Save Guest' : 'Add Guest'}
          onPress={handleSave}
          variant="primary"
          size="md"
          fullWidth={!onCancel}
          loading={loading}
          className={onCancel ? 'flex-1' : ''}
        />
      </View>
    </View>
  );
}
