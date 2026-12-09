import { router } from 'expo-router';
import { Text, View } from 'react-native';

import {
  AppButton,
  Badge,
  InfoRow,
  ScreenShell,
  SectionCard,
} from '@/components/common';
import { useActiveHousehold } from '@/hooks/queries/use-guest-queries';

export default function GuestDocumentsScreen() {
  const { activeHousehold } = useActiveHousehold();

  return (
    <ScreenShell
      badge="Tickets & IDs"
      subtitle={activeHousehold.groupName}
      title="Travel & Masked Gov IDs"
    >
      <SectionCard className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
            Travel Tickets (AI OCR)
          </Text>
          <AppButton
            label="+ Upload Ticket PDF"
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

      <SectionCard className="gap-2.5">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1">
            <Text className="text-xs font-extrabold text-navy-900 dark:text-white">
              Government IDs (AES-256 Masked)
            </Text>
            <Text className="text-[10px] text-slate-500 dark:text-slate-400">
              Auto-purged 15 days post-event
            </Text>
          </View>
          <AppButton
            label="+ Scan ID Card"
            onPress={() =>
              router.push({
                pathname: '/modals/ocr-scan',
                params: { hhId: activeHousehold.id, docType: 'ID_CARD' },
              })
            }
            variant="primary"
            size="sm"
            fullWidth={false}
          />
        </View>

        {activeHousehold.members.map((m) => (
          <View
            key={m.name}
            className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex-row items-center justify-between"
          >
            <View>
              <Text className="text-xs font-bold text-slate-900 dark:text-white">
                {m.name}
              </Text>
              <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                Age {m.age} • {m.gender} • {m.diet}
              </Text>
            </View>
            <Badge
              label={m.idMasked || 'Pending ID'}
              tone={m.idMasked ? 'emerald' : 'rose'}
            />
          </View>
        ))}
      </SectionCard>
    </ScreenShell>
  );
}
