import { View } from "react-native";

import AppButton from "@/components/common/AppButton";
import BottomSheet from "@/components/common/BottomSheet";
import { Text } from "@/components/ui/text";

import type { SavedAddress } from "../savedAddresses.types";

type DeleteSavedAddressSheetProps = {
  address: SavedAddress | null;
  isDeleting: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

export function DeleteSavedAddressSheet({
  address,
  isDeleting,
  errorMessage,
  onConfirm,
  onClose,
}: DeleteSavedAddressSheetProps) {
  return (
    <BottomSheet
      visible={address !== null}
      onClose={() => {
        if (!isDeleting) onClose();
      }}
    >
      <View className="gap-4 px-4 pb-6 pt-4">
        <View className="gap-1.5">
          <Text className="text-center text-xl font-bold text-foreground">
            Удалить адрес?
          </Text>
          {address && (
            <Text className="text-center text-sm text-muted-foreground">
              «{address.title}» — {address.address}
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
            variant="destructive"
            onPress={onConfirm}
            isDisabled={isDeleting}
            isLoading={isDeleting}
          >
            Удалить
          </AppButton>

          <AppButton
            variant="outline"
            onPress={onClose}
            isDisabled={isDeleting}
          >
            Отмена
          </AppButton>
        </View>
      </View>
    </BottomSheet>
  );
}
