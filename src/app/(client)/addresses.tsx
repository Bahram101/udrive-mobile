import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";

import AppButton from "@/components/common/AppButton";
import ConfirmSheet from "@/components/common/ConfirmSheet";
import ScreenLayout from "@/components/common/ScreenLayout";
import Toast from "@/components/common/Toast";
import Loader from "@/components/ui/Loader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { COLORS } from "@/constants/theme";
import { SavedAddressRow } from "@/features/savedAddresses/components/SavedAddressRow";
import { useDeleteSavedAddress } from "@/features/savedAddresses/hooks/useDeleteSavedAddress";
import { useSavedAddresses } from "@/features/savedAddresses/hooks/useSavedAddresses";
import { SAVED_ADDRESSES_LIMIT } from "@/features/savedAddresses/savedAddresses.constants";
import type { SavedAddress } from "@/features/savedAddresses/savedAddresses.types";

const keyExtractor = (item: SavedAddress) => item.id;

function ItemSeparator() {
  return <View className="h-3" />;
}

export default function ClientAddressesScreen() {
  const router = useRouter();
  const savedAddresses = useSavedAddresses();
  const deleteAddress = useDeleteSavedAddress();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<SavedAddress | null>(
    null,
  );
  const [showDeletedToast, setShowDeletedToast] = useState(false);

  const addresses = savedAddresses.data ?? [];
  const isLimitReached = addresses.length >= SAVED_ADDRESSES_LIMIT;

  function handleOpenNewAddress() {
    router.push("/saved-address-new");
  }

  function handleRequestDelete(address: SavedAddress) {
    deleteAddress.reset();
    setAddressToDelete(address);
  }

  function handleCloseDeleteSheet() {
    setAddressToDelete(null);
    deleteAddress.reset();
  }

  function handleConfirmDelete() {
    if (!addressToDelete) return;
    deleteAddress.mutate(addressToDelete.id, {
      onSuccess: () => {
        setAddressToDelete(null);
        setShowDeletedToast(true);
      },
    });
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await savedAddresses.refetch();
    } finally {
      setIsRefreshing(false);
    }
  }

  if (savedAddresses.isPending) {
    return (
      <ScreenLayout>
        <Loader color={COLORS.brand[600]} />
      </ScreenLayout>
    );
  }

  if (savedAddresses.isError && !savedAddresses.data) {
    return (
      <ScreenLayout>
        <VStack className="flex-1 items-center justify-center gap-4 px-4">
          <Text className="text-center text-destructive">
            {savedAddresses.error.message}
          </Text>
          <AppButton onPress={() => void savedAddresses.refetch()}>
            Повторить
          </AppButton>
        </VStack>
      </ScreenLayout>
    );
  }

  return (
    <>
      <ScreenLayout>
        <View className="flex-1">
          <FlatList
            className="flex-1"
            data={addresses}
            keyExtractor={keyExtractor}
            renderItem={({ item }) => (
              <SavedAddressRow
                item={item}
                onDeletePress={handleRequestDelete}
              />
            )}
            ItemSeparatorComponent={ItemSeparator}
            ListHeaderComponent={
              addresses.length > 0 ? (
                <Text className="mb-3 text-base font-semibold">Мои адреса</Text>
              ) : undefined
            }
            ListEmptyComponent={
              <VStack className="flex-1 items-center justify-center gap-4 px-4 py-12">
                <Ionicons name="bookmark-outline" size={40} color="#a3a3a3" />
                <VStack className="items-center gap-1">
                  <Text className="text-center text-base font-semibold text-foreground">
                    Сохранённых адресов пока нет
                  </Text>
                  <Text className="text-center text-sm text-muted-foreground">
                    Добавьте дом, работу или другие частые места, чтобы быстрее
                    оформлять заказы
                  </Text>
                </VStack>
                <AppButton onPress={handleOpenNewAddress}>
                  Добавить адрес
                </AppButton>
              </VStack>
            }
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }}
          />

          {addresses.length > 0 && (
            <View className="gap-2 pb-4 pt-2">
              {isLimitReached && (
                <Text className="text-center text-xs text-muted-foreground">
                  Достигнут лимит в {SAVED_ADDRESSES_LIMIT} сохранённых адресов.
                  Удалите один из адресов, чтобы добавить новый.
                </Text>
              )}

              <AppButton
                onPress={handleOpenNewAddress}
                isDisabled={isLimitReached}
              >
                Добавить адрес
              </AppButton>
            </View>
          )}
        </View>
      </ScreenLayout>

      <ConfirmSheet
        visible={addressToDelete !== null}
        title="Удалить адрес?"
        description={
          addressToDelete
            ? `«${addressToDelete.title}» — ${addressToDelete.address}`
            : undefined
        }
        confirmLabel="Удалить"
        isPending={deleteAddress.isPending}
        errorMessage={
          deleteAddress.isError ? deleteAddress.error.message : null
        }
        onConfirm={handleConfirmDelete}
        onClose={handleCloseDeleteSheet}
      />

      <Toast
        visible={showDeletedToast}
        message="Адрес удалён"
        onHide={() => setShowDeletedToast(false)}
      />
    </>
  );
}
