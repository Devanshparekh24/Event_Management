import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export default function SentryTestErrorScreen() {
  const [triggeredAt, setTriggeredAt] = useState<string | null>(null);

  const handleTriggerError = () => {
    const stamp = String(Date.now());
    setTriggeredAt(stamp);
    setTimeout(() => {
      throw new Error(`Sentry test error ${stamp}`);
    }, 0);
  };

  return (
    <View className="flex-1 items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <Text className="mb-3 text-xl font-bold text-slate-900 dark:text-slate-50">
        Sentry Verification Route
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={handleTriggerError}
        className="rounded-xl bg-rose-600 px-5 py-3 active:opacity-80"
      >
        <Text className="font-semibold text-white">
          Trigger Sentry Test Error
        </Text>
      </Pressable>
      {triggeredAt ? (
        <Text className="mt-4 text-sm text-slate-700 dark:text-slate-300">
          Triggered: Sentry test error {triggeredAt}
        </Text>
      ) : null}
    </View>
  );
}
