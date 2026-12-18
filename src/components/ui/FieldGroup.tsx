import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { UI_SURFACE } from '@/constants/ui-styles';

export interface FieldGroupProps {
  label?: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function FieldGroup({
  label,
  required = false,
  error,
  className = '',
  children,
}: FieldGroupProps) {
  return (
    <View className={`gap-1.5 ${className}`}>
      {label ? (
        <Text className={UI_SURFACE.formLabel}>
          {label}
          {required ? ' *' : ''}
        </Text>
      ) : null}
      {children}
      {error ? (
        <Text className={`${UI_SURFACE.formError} px-1`}>{error}</Text>
      ) : null}
    </View>
  );
}
