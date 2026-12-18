import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useResponsive } from "@/hooks/use-responsive";

export interface ResponsiveContainerProps {
  children: ReactNode;
  scroll?: boolean;
  narrow?: boolean;
  keyboardAvoiding?: boolean;
  className?: string;
  contentClassName?: string;
  gap?: number;
}

export function ResponsiveContainer({
  children,
  scroll = true,
  narrow = false,
  keyboardAvoiding = false,
  className = "",
  contentClassName = "",
  gap = 12,
}: ResponsiveContainerProps) {
  const insets = useSafeAreaInsets();
  const { horizontalPadding, contentMaxWidth, formMaxWidth, isWide } =
    useResponsive();
  const maxWidth = narrow ? formMaxWidth : contentMaxWidth;

  const innerContent = (
    <View
      style={{
        width: "100%",
        maxWidth,
        alignSelf: "center",
        paddingHorizontal: horizontalPadding,
        paddingTop: isWide ? 18 : 14,
        paddingBottom: (isWide ? 36 : 28) + insets.bottom,
        gap,
      }}
      className={contentClassName}
    >
      {children}
    </View>
  );

  const body = scroll ? (
    <ScrollView
      className={`flex-1 ${className}`}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {innerContent}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${className}`}>{innerContent}</View>
  );

  if (!keyboardAvoiding) return body;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {body}
    </KeyboardAvoidingView>
  );
}
