import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  AppButton,
  AppInput,
  ChipSelector,
  ScreenShell,
  SectionCard,
  SegmentedTabs,
} from '@/components/common';
import {
  useAddVendorMutation,
  useUpdateVendorMutation,
  useVendorsQuery,
} from '@/hooks/queries/use-vendor-queries';
import {
  customCategorySchema,
  vendorProfileSchema,
} from '@/schemas/vendor.schema';
import { useAppStore } from '@/store/use-app-store';
import { validateWithZod } from '@/utils/validation';

export interface VendorProfileScreenProps {
  embedded?: boolean;
}

export default function VendorProfileScreen({
  embedded = false,
}: VendorProfileScreenProps) {
  const { data: vendors = [] } = useVendorsQuery();
  const addVendorMutation = useAddVendorMutation();
  const updateVendorMutation = useUpdateVendorMutation();

  const selectedVendorId = useAppStore((s) => s.selectedVendorId);
  const setSelectedVendorId = useAppStore((s) => s.setSelectedVendorId);
  const serviceCategories = useAppStore((s) => s.serviceCategories);
  const addServiceCategory = useAppStore((s) => s.addServiceCategory);
  const showToast = useAppStore((s) => s.showToast);

  const activeVendor =
    vendors.find((v) => v.id === selectedVendorId) || vendors[0] || null;

  const [mode, setMode] = useState<'UPDATE' | 'REGISTER'>(
    activeVendor ? 'UPDATE' : 'REGISTER',
  );
  const [businessName, setBusinessName] = useState(activeVendor?.name || '');
  const [contactPerson, setContactPerson] = useState(
    activeVendor?.contact || '',
  );
  const [phone, setPhone] = useState(activeVendor?.phone || '');
  const [city, setCity] = useState(activeVendor?.city || '');
  const [quote, setQuote] = useState(
    activeVendor?.quote ? String(activeVendor.quote) : '',
  );
  const [selectedCats, setSelectedCats] = useState<string[]>(
    activeVendor?.services ||
      (activeVendor?.category ? [activeVendor.category] : []),
  );
  const [customCat, setCustomCat] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const handleToggleCat = (cat: string) => {
    setErrors((e) => ({ ...e, services: undefined }));
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const handleAddCustomCat = () => {
    const result = validateWithZod(customCategorySchema, {
      category: customCat,
    });
    if (!result.success) {
      setErrors((e) => ({ ...e, customCat: result.firstError }));
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors((e) => ({ ...e, customCat: undefined, services: undefined }));
    addServiceCategory(result.data.category);
    if (!selectedCats.includes(result.data.category)) {
      setSelectedCats((prev) => [...prev, result.data.category]);
    }
    setCustomCat('');
    showToast(`Added custom category "${result.data.category}"!`);
  };

  const handleSave = async () => {
    const result = validateWithZod(vendorProfileSchema, {
      name: businessName,
      contact: contactPerson,
      phone,
      city,
      quote,
      services: selectedCats,
    });

    if (!result.success) {
      setErrors(result.errors);
      showToast(result.firstError, 'amber');
      return;
    }

    setErrors({});
    if (mode === 'UPDATE' && activeVendor) {
      await updateVendorMutation.mutateAsync({
        vendorId: activeVendor.id,
        ...result.data,
      });
      showToast(`Updated "${result.data.name}" & synced categories to Host!`);
    } else {
      const res = await addVendorMutation.mutateAsync({
        category: result.data.services[0],
        ...result.data,
      });
      setSelectedVendorId(res.created.id);
      setMode('UPDATE');
      showToast(`Registered "${result.data.name}" & synced to Host Hub!`);
    }
  };

  const formBody = (
    <>
      <SegmentedTabs
        value={mode}
        onChange={setMode}
        options={[
          { value: 'UPDATE', label: 'Update Profile' },
          { value: 'REGISTER', label: '+ Register New Vendor', tone: 'amber' },
        ]}
      />

      <SectionCard className="gap-2.5">
        <AppInput
          label="Business Name"
          required
          value={businessName}
          onChangeText={(val) => {
            setErrors((e) => ({ ...e, name: undefined }));
            setBusinessName(val);
          }}
          placeholder="Business Name"
          error={errors.name}
        />
        <View className="flex-row gap-2">
          <AppInput
            label="Contact Person"
            required
            value={contactPerson}
            onChangeText={(val) => {
              setErrors((e) => ({ ...e, contact: undefined }));
              setContactPerson(val);
            }}
            placeholder="Contact Person"
            error={errors.contact}
            className="flex-1"
          />
          <AppInput
            label="Mobile"
            required
            value={phone}
            onChangeText={(val) => {
              setErrors((e) => ({ ...e, phone: undefined }));
              setPhone(val);
            }}
            placeholder="Mobile"
            error={errors.phone}
            className="flex-1"
          />
        </View>
        <View className="flex-row gap-2">
          <AppInput
            label="City"
            required
            value={city}
            onChangeText={(val) => {
              setErrors((e) => ({ ...e, city: undefined }));
              setCity(val);
            }}
            placeholder="City"
            error={errors.city}
            className="flex-1"
          />
          <AppInput
            label="Quote (₹)"
            required
            value={quote}
            onChangeText={(val) => {
              setErrors((e) => ({ ...e, quote: undefined }));
              setQuote(val);
            }}
            keyboardType="number-pad"
            placeholder="Quote (₹)"
            error={errors.quote}
            className="flex-1"
          />
        </View>

        <Text className="text-xs font-bold text-navy-900 dark:text-white mt-1">
          Services Offered ({selectedCats.length} Selected)
        </Text>
        <ChipSelector
          items={serviceCategories}
          selectedValue={selectedCats}
          onSelect={handleToggleCat}
          wrap
        />
        {errors.services ? (
          <Text className="text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
            {errors.services}
          </Text>
        ) : null}

        <View className="flex-row gap-1.5 items-start mt-1">
          <AppInput
            value={customCat}
            onChangeText={(val) => {
              setErrors((e) => ({ ...e, customCat: undefined }));
              setCustomCat(val);
            }}
            placeholder="Custom category (e.g., Drone Films)"
            error={errors.customCat}
            className="flex-1"
          />
          <AppButton
            label="+ Add"
            onPress={handleAddCustomCat}
            variant="accent"
            size="md"
            fullWidth={false}
          />
        </View>

        <AppButton
          label={
            mode === 'UPDATE'
              ? 'Save Profile & Sync to Host'
              : 'Complete Registration & Sync'
          }
          onPress={handleSave}
          variant="success"
          className="mt-1"
        />
      </SectionCard>
    </>
  );

  if (embedded) {
    return <View className="gap-3">{formBody}</View>;
  }

  return (
    <ScreenShell
      badge="Vendor Profile"
      subtitle="Multi-category & custom services"
      title="Profile & Registration"
      narrow
      keyboardAvoiding
    >
      {formBody}
    </ScreenShell>
  );
}
