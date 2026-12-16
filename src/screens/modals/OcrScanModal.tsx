import { router, useLocalSearchParams } from 'expo-router';
import { IdCard, Ticket } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { ModalShell } from '@/components/ui/ModalShell';
import {
  useHouseholdsQuery,
  useScanDocumentMutation,
} from '@/hooks/queries/use-guest-queries';
import { useAppStore } from '@/store/use-app-store';

export default function OcrScanModal() {
  const { hhId, docType } = useLocalSearchParams<{
    hhId?: string;
    docType?: string;
  }>();
  const resolvedHhId = Array.isArray(hhId) ? hhId[0] : hhId;
  const resolvedDocType = Array.isArray(docType) ? docType[0] : docType;

  const { data: households = [] } = useHouseholdsQuery();
  const scanDocumentMutation = useScanDocumentMutation();
  const showToast = useAppStore((s) => s.showToast);

  const hh = households.find((h) => h.id === resolvedHhId) || households[0];
  const isTicket = resolvedDocType === 'TICKET';

  const handleCompleteScan = async () => {
    await scanDocumentMutation.mutateAsync({
      hhId: hh.id,
      docType: isTicket ? 'TICKET' : 'ID_CARD',
    });
    showToast(
      isTicket
        ? `OCR Verified Return PNR 8921044512 for ${hh.groupName}!`
        : `All IDs verified & masked for ${hh.groupName}!`,
    );
    router.back();
  };

  return (
    <ModalShell
      title="AI Document OCR Scanner"
      subtitle={hh.groupName}
      scroll={false}
      keyboardAvoiding={false}
      contentClassName="flex-1 justify-center items-center"
    >
      <View className="w-32 h-40 rounded-2xl bg-slate-900 border-2 border-amber-400 items-center justify-center gap-2">
        {isTicket ? (
          <Ticket color="#FBBF24" size={38} />
        ) : (
          <IdCard color="#FBBF24" size={38} />
        )}
        <Text className="text-amber-400 text-xs font-extrabold">
          {isTicket ? 'IRCTC / 6E PDF' : 'GOVT ID CARD'}
        </Text>
      </View>

      <Text className="text-xs text-slate-500 dark:text-slate-400 text-center">
        {isTicket
          ? 'Ready to extract PNR, Carrier, Arrival/Departure & Coach/Berth.'
          : 'Ready to extract Name, DOB, Gender & mask ID via AES-256.'}
      </Text>

      <AppButton
        label="Simulate OCR Scan & Save"
        onPress={handleCompleteScan}
        variant="success"
      />
      <AppButton
        label="Cancel"
        onPress={() => router.back()}
        variant="subtle"
      />
    </ModalShell>
  );
}
