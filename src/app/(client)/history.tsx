import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItem,
  Pressable,
  View,
} from "react-native";

import AppButton from "@/components/common/AppButton";
import ScreenLayout from "@/components/common/ScreenLayout";
import Loader from "@/components/ui/Loader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { COLORS } from "@/constants/theme";
import { OrderCard } from "@/features/orders/components/OrderCard";
import { useClientOrderHistory } from "@/features/orders/hooks/useClientOrderHistory";
import { useCurrentOrder } from "@/features/orders/hooks/useCurrentOrder";
import type { Order } from "@/features/orders/orders.types";

const keyExtractor = (item: Order) => item.id;

const renderOrderItem: ListRenderItem<Order> = ({ item }) => (
  <OrderCard order={item} showDate />
);

function ItemSeparator() {
  return <View className="h-3" />;
}

function EmptyHistory() {
  return (
    <VStack className="flex-1 items-center justify-center gap-3 py-12">
      <Ionicons name="car-outline" size={40} color="#a3a3a3" />
      <Text className="text-center text-muted-foreground">
        Поездок пока нет
      </Text>
    </VStack>
  );
}

export default function ClientHistoryScreen() {
  const router = useRouter();
  const currentOrder = useCurrentOrder("client");
  const history = useClientOrderHistory();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { refetch: refetchHistory } = history;

  // useFocusEffect re-runs whenever the callback identity changes, so it must
  // stay stable regardless of whether the React Compiler memoizes this screen.
  useFocusEffect(
    useCallback(() => {
      void refetchHistory({ cancelRefetch: false });
    }, [refetchHistory]),
  );

  const orders = history.data?.pages.flatMap((page) => page.orders) ?? [];

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await Promise.all([history.refetch(), currentOrder.refetch()]);
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleEndReached() {
    if (
      history.hasNextPage &&
      !history.isFetchingNextPage &&
      !history.isFetchNextPageError
    ) {
      void history.fetchNextPage();
    }
  }

  if (history.isPending) {
    return (
      <ScreenLayout>
        <Loader color={COLORS.brand[600]} />
      </ScreenLayout>
    );
  }

  if (history.isError && orders.length === 0) {
    return (
      <ScreenLayout>
        <VStack className="flex-1 items-center justify-center gap-4 px-4">
          <Text className="text-center text-destructive">
            {history.error.message}
          </Text>
          <AppButton onPress={() => void history.refetch()}>
            Повторить
          </AppButton>
        </VStack>
      </ScreenLayout>
    );
  }

  const listHeader = (
    <VStack className="mb-3 gap-4">
      {currentOrder.data && (
        <VStack className="gap-2">
          <Text className="text-base font-semibold">Текущий заказ</Text>
          <Pressable onPress={() => router.navigate("/(client)/home")}>
            <OrderCard order={currentOrder.data} highlighted />
          </Pressable>
        </VStack>
      )}

      <Text className="text-base font-semibold">Поездки</Text>
    </VStack>
  );

  const listFooter = history.isFetchingNextPage ? (
    <View className="py-4">
      <ActivityIndicator color={COLORS.brand[600]} />
    </View>
  ) : history.isFetchNextPageError ? (
    <Pressable
      onPress={() => void history.fetchNextPage()}
      className="items-center py-4"
    >
      <Text className="text-sm text-destructive">
        Не удалось загрузить ещё. Нажмите, чтобы повторить
      </Text>
    </Pressable>
  ) : undefined;

  return (
    <ScreenLayout>
      <FlatList
        className="flex-1"
        data={orders}
        keyExtractor={keyExtractor}
        renderItem={renderOrderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={EmptyHistory}
        ListFooterComponent={listFooter}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
      />
    </ScreenLayout>
  );
}
