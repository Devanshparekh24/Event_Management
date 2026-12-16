import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { ModalShell } from '@/components/ui/ModalShell';
import { useAppStore } from '@/store/use-app-store';

export default function NudgeModal() {
  const showToast = useAppStore((s) => s.showToast);

  return (
    <ModalShell
      title="Send Smart Targeted Nudges"
      subtitle="WhatsApp & Push Broadcast"
      keyboardAvoiding={false}
    >
      <Pressable
        onPress={() => {
          showToast('Sent Return Ticket nudge to 2 pending households!');
          router.back();
        }}
        className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-700/50"
      >
        <Text className="text-xs font-extrabold text-amber-950 dark:text-amber-200">
          Nudge Missing Return Tickets (2 Groups)
        </Text>
        <Text className="text-[10px] text-amber-800 dark:text-amber-300 mt-0.5">
          Kishanpuria Family & Delhi Flight Guests
        </Text>
      </Pressable>

      <Pressable
        onPress={() => {
          showToast('Sent Missing ID Card reminder to 3 pending guests!');
          router.back();
        }}
        className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-700/50"
      >
        <Text className="text-xs font-extrabold text-rose-950 dark:text-rose-200">
          Nudge Pending Gov IDs (3 Guests)
        </Text>
        <Text className="text-[10px] text-rose-800 dark:text-rose-300 mt-0.5">
          Bimala Agarwal, Seemankar Deka, Vincy Varghese
        </Text>
      </Pressable>
    </ModalShell>
  );
}
