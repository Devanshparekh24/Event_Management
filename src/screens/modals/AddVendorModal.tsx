import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { ModalShell } from '@/components/ui/ModalShell';
import { useAddVendorMutation } from '@/hooks/queries/use-vendor-queries';
import { vendorQuickAddSchema } from '@/schemas/vendor.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export default function AddVendorModal() {
  const addVendorMutation = useAddVendorMutation();
  const serviceCategories = useAppStore((s) => s.serviceCategories);
  const showToast = useAppStore((s) => s.showToast);

  const [category, setCategory] = useState(serviceCategories[0] || 'Caterer');
  const [name, setName] = useState('Royal Fireworks & Pyro');
  const [quote, setQuote] = useState('85000');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const handleSave = async () => {
    const result = validateWithZod(vendorQuickAddSchema, {
      category,
      name,
      quote,
    });
    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    await addVendorMutation.mutateAsync(result.data);
    showToast(
      `Added ${result.data.name} (${result.data.category}) & sent portal link!`,
    );
    router.back();
  };

  return (
    <ModalShell title="Add Service Provider" subtitle="Vendor Onboarding">
      <View className="gap-1.5">
        <Text className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Category
        </Text>
        <ChipSelector
          items={serviceCategories}
          selectedValue={category}
          onSelect={setCategory}
        />
      </View>

      <AppInput
        label="Agency / Artist Name"
        required
        value={name}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, name: undefined }));
          setName(val);
        }}
        error={errors.name}
      />
      <AppInput
        label="Agreed Quote (₹)"
        required
        value={quote}
        onChangeText={(val) => {
          setErrors((e) => ({ ...e, quote: undefined }));
          setQuote(val);
        }}
        keyboardType="number-pad"
        error={errors.quote}
      />
      <AppButton
        label="Save Vendor & Generate Portal Link"
        onPress={handleSave}
        variant="primary"
        className="mt-1"
      />
    </ModalShell>
  );
}
