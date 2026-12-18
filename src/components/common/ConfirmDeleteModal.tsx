import { AlertTriangle, Trash2 } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { AppModal } from '@/components/common/AppModal';
import { AppButton } from '@/components/ui/AppButton';

export interface ConfirmDeleteModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  subtitle?: string;
  headline: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
}

export function ConfirmDeleteModal({
  visible,
  onClose,
  onConfirm,
  title,
  subtitle,
  headline,
  description,
  confirmLabel = 'Delete',
  loading = false,
}: ConfirmDeleteModalProps) {
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      placement="sheet"
      badge="Confirm Removal"
      title={title}
      subtitle={subtitle}
      icon={<AlertTriangle color="#FB7185" size={18} />}
      footer={
        <View className="flex-row gap-2">
          <AppButton
            label="Cancel"
            variant="outline"
            size="md"
            fullWidth={false}
            disabled={loading}
            onPress={onClose}
            className="flex-1"
          />
          <AppButton
            label={confirmLabel}
            variant="danger"
            size="md"
            fullWidth={false}
            loading={loading}
            leftIcon={<Trash2 color="#FFFFFF" size={14} />}
            onPress={onConfirm}
            className="flex-1"
          />
        </View>
      }
    >
      <View className="gap-2">
        <Text className="text-xs font-bold text-slate-900 dark:text-white">
          {headline}
        </Text>
        <Text className="text-xs leading-5 text-slate-600 dark:text-slate-300">
          {description}
        </Text>
      </View>
    </AppModal>
  );
}
