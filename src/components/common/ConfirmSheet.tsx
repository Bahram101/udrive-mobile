import { View } from "react-native";

import AppButton from "@/components/common/AppButton";
import BottomSheet from "@/components/common/BottomSheet";
import { Text } from "@/components/ui/text";

type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "default" | "destructive";
  isPending?: boolean;
  errorMessage?: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * Shared confirmation modal sheet with title, optional description,
 * inline error message, and confirm/cancel actions.
 */
export default function ConfirmSheet({
  visible,
  title,
  description,
  confirmLabel = "Подтвердить",
  cancelLabel = "Отмена",
  confirmVariant = "destructive",
  isPending = false,
  errorMessage,
  onConfirm,
  onClose,
}: ConfirmSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      onClose={() => {
        if (!isPending) onClose();
      }}
    >
      <View className="gap-4 px-4 pb-6 pt-4">
        <View className="gap-1.5">
          <Text className="text-center text-xl font-bold text-foreground">
            {title}
          </Text>
          {description && (
            <Text className="text-center text-sm text-muted-foreground">
              {description}
            </Text>
          )}
        </View>

        {errorMessage && (
          <Text className="text-center text-sm text-destructive">
            {errorMessage}
          </Text>
        )}

        <View className="gap-2">
          <AppButton
            variant={confirmVariant}
            onPress={onConfirm}
            isDisabled={isPending}
            isLoading={isPending}
          >
            {confirmLabel}
          </AppButton>

          <AppButton variant="outline" onPress={onClose} isDisabled={isPending}>
            {cancelLabel}
          </AppButton>
        </View>
      </View>
    </BottomSheet>
  );
}
