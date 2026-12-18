import { View } from 'react-native';

import { AppButton, type AppButtonVariant } from '@/components/ui/AppButton';

export interface FormActionFooterProps {
  submitLabel: string;
  onSubmit: () => void;
  onCancel?: () => void;
  cancelLabel?: string;
  submitVariant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function FormActionFooter({
  submitLabel,
  onSubmit,
  onCancel,
  cancelLabel = 'Cancel',
  submitVariant = 'primary',
  loading = false,
  disabled = false,
  className = 'pt-1',
}: FormActionFooterProps) {
  return (
    <View className={`flex-row gap-2 ${className}`}>
      {onCancel ? (
        <AppButton
          label={cancelLabel}
          onPress={onCancel}
          variant="outline"
          size="md"
          fullWidth={false}
          disabled={loading}
          className="flex-1"
        />
      ) : null}
      <AppButton
        label={submitLabel}
        onPress={onSubmit}
        variant={submitVariant}
        size="md"
        fullWidth={!onCancel}
        loading={loading}
        disabled={disabled}
        className={onCancel ? 'flex-1' : ''}
      />
    </View>
  );
}
