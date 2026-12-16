import { router } from 'expo-router';
import { Briefcase, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import {
  ChipSelector,
  EmptyState,
  HeroBannerCard,
  ResponsiveGrid,
  ScreenShell,
  StatStrip,
} from '@/components/common';
import { VendorCard } from '@/components/vendor/VendorCard';
import {
  useToggleVendorTaskMutation,
  useVendorsQuery,
} from '@/hooks/queries/use-vendor-queries';
import { useAppStore } from '@/store/use-app-store';
import { formatLakhs } from '@/utils/formatters';

export default function HostVendorsScreen() {
  const { data: vendors = [] } = useVendorsQuery();
  const toggleVendorMutation = useToggleVendorTaskMutation();
  const serviceCategories = useAppStore((s) => s.serviceCategories);
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const totalQuote = vendors.reduce((acc, v) => acc + v.quote, 0);
  const totalPaid = vendors.reduce((acc, v) => acc + v.paid, 0);
  const filteredVendors =
    categoryFilter === 'ALL'
      ? vendors
      : vendors.filter(
          (v) =>
            v.category === categoryFilter ||
            (v.services && v.services.includes(categoryFilter)),
        );

  const filterOptions = [
    { value: 'ALL', label: `All (${vendors.length})` },
    ...serviceCategories.map((cat) => ({ value: cat, label: cat })),
  ];

  return (
    <ScreenShell
      showBack
      badge={`${serviceCategories.length} Categories`}
      subtitle="Deliverables & Ledger"
      title="Service Providers"
      rightSlot={
        <Pressable
          onPress={() => router.push('/modals/add-vendor')}
          className="bg-amber-500 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
        >
          <Plus color="#0F213E" size={13} />
          <Text className="text-navy-950 font-extrabold text-[10px]">
            Vendor
          </Text>
        </Pressable>
      }
    >
      <ChipSelector
        items={filterOptions}
        selectedValue={categoryFilter}
        onSelect={setCategoryFilter}
        accentTone="amber"
      />

      <HeroBannerCard paddingClass="p-3">
        <StatStrip
          variant="glass"
          items={[
            {
              label: 'Total Quotes',
              value: formatLakhs(totalQuote),
              tone: 'light',
            },
            {
              label: 'Advance Paid',
              value: formatLakhs(totalPaid),
              tone: 'emerald',
            },
            {
              label: 'Balance Due',
              value: formatLakhs(totalQuote - totalPaid),
              tone: 'amber',
            },
          ]}
        />
      </HeroBannerCard>

      {filteredVendors.length === 0 ? (
        <EmptyState
          icon={<Briefcase color="#64748B" size={20} />}
          title={`No vendors in "${categoryFilter}"`}
          subtitle="Add a vendor under this category or switch back to All."
          actionLabel="+ Add Vendor"
          onAction={() => router.push('/modals/add-vendor')}
        />
      ) : (
        <ResponsiveGrid phoneColumns={1} tabletColumns={2} gap={10}>
          {filteredVendors.map((v) => (
            <VendorCard
              key={v.id}
              vendor={v}
              onToggleDone={(id) => toggleVendorMutation.mutate(id)}
            />
          ))}
        </ResponsiveGrid>
      )}
    </ScreenShell>
  );
}
