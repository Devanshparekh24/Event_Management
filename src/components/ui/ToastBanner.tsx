import { BellRing, CheckCircle2 } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { useAppStore } from '@/store/use-app-store';

export function ToastBanner() {
  const toast = useAppStore((s) => s.toast);
  if (!toast.visible) return null;

  const isAmber = toast.type === 'amber';
  return (
    <View
      pointerEvents="none"
      className="absolute top-14 left-4 right-4 z-50 items-center"
    >
      <View
        style={{ width: '100%', maxWidth: 440 }}
        className="bg-slate-900/95 px-3.5 py-2.5 rounded-2xl border border-slate-700 flex-row items-center gap-2.5 shadow-lg"
      >
        <View
          className={`w-6 h-6 rounded-full items-center justify-center ${
            isAmber ? 'bg-amber-500/20' : 'bg-emerald-500/20'
          }`}
        >
          {isAmber ? (
            <BellRing color="#FBBF24" size={14} />
          ) : (
            <CheckCircle2 color="#34D399" size={14} />
          )}
        </View>
        <Text className="flex-1 text-white text-xs font-medium">
          {toast.message}
        </Text>
      </View>
    </View>
  );
}
