import { Ionicons } from "@expo/vector-icons";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";

import ScreenLayout, {
  useFloatingHeaderHeight,
} from "@/components/common/ScreenLayout";
import Loader from "@/components/ui/Loader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { CARD_SHADOW, COLORS } from "@/constants/theme";
import { CreateOrderMap } from "@/features/orders/components/CreateOrderMap";
import { OrderMap } from "@/features/orders/components/OrderMap";
import { OrderNotice } from "@/features/orders/components/OrderNotice";
import { OrderSheet } from "@/features/orders/components/OrderSheet";
import { useCancelClientOrder } from "@/features/orders/hooks/useCancelClientOrder";
import { useCurrentOrder } from "@/features/orders/hooks/useCurrentOrder";

type ClientOrderNoticesProps = {
  driverCancelled: boolean;
  tripCompleted: boolean;
  onDismissDriverCancelled: () => void;
  onDismissTripCompleted: () => void;
  floating?: boolean;
};

function ClientOrderNotices({
  driverCancelled,
  tripCompleted,
  onDismissDriverCancelled,
  onDismissTripCompleted,
  floating = false,
}: ClientOrderNoticesProps) {
  if (!driverCancelled && !tripCompleted) return null;

  const wrap = (node: ReactNode) =>
    floating ? (
      <View style={CARD_SHADOW} className="rounded-2xl bg-card">
        {node}
      </View>
    ) : (
      node
    );

  return (
    <>
      {driverCancelled &&
        wrap(
          <OrderNotice
            tone="destructive"
            title="Водитель отменил заказ"
            description="Не переживайте — можете оформить новый заказ прямо сейчас."
            onDismiss={onDismissDriverCancelled}
          />,
        )}

      {tripCompleted &&
        wrap(
          <OrderNotice
            tone="success"
            title="Поездка завершена"
            description="Спасибо, что выбрали uDrive!"
            onDismiss={onDismissTripCompleted}
          />,
        )}
    </>
  );
}

export default function ClientHomeScreen() {
  const floatingHeaderHeight = useFloatingHeaderHeight();
  const currentOrder = useCurrentOrder("client");
  const cancelOrder = useCancelClientOrder();

  const lastOrderId = useRef<string | null>(null);
  const lastOrderStatus = useRef<string | null>(null);
  const selfCancelled = useRef(false);
  const [driverCancelled, setDriverCancelled] = useState(false);
  const [tripCompleted, setTripCompleted] = useState(false);

  useEffect(() => {
    if (currentOrder.data) {
      if (currentOrder.data.id !== lastOrderId.current) {
        setDriverCancelled(false);
        setTripCompleted(false);
      }
      lastOrderId.current = currentOrder.data.id;
      lastOrderStatus.current = currentOrder.data.status;
      return;
    }

    if (lastOrderId.current && !selfCancelled.current) {
      if (lastOrderStatus.current === "STARTED") {
        setTripCompleted(true);
      } else {
        setDriverCancelled(true);
      }
    }

    lastOrderId.current = null;
    lastOrderStatus.current = null;
    selfCancelled.current = false;
  }, [currentOrder.data]);

  function handleCancel() {
    if (!currentOrder.data) return;

    selfCancelled.current = true;
    cancelOrder.mutate(currentOrder.data.id, {
      onSuccess: () => currentOrder.refetch(),
    });
  }

  if (currentOrder.isPending) {
    return (
      <ScreenLayout floatingHeader>
        <Loader color={COLORS.brand[600]} />
      </ScreenLayout>
    );
  }

  if (currentOrder.data?.driverId) {
    return (
      <ScreenLayout
        floatingHeader
        topBarRight={
          <Pressable hitSlop={8}>
            <Ionicons name="settings-outline" size={22} color="#0a0a0a" />
          </Pressable>
        }
      >
        <OrderMap order={currentOrder.data} role="client" />

        <OrderSheet
          order={currentOrder.data}
          onCancel={handleCancel}
          isCancelling={cancelOrder.isPending}
          cancelErrorMessage={cancelOrder.error?.message}
        />
      </ScreenLayout>
    );
  }

  if (currentOrder.data) {
    return (
      <ScreenLayout>
        <VStack className="flex-1 gap-2">
          <ClientOrderNotices
            driverCancelled={driverCancelled}
            tripCompleted={tripCompleted}
            onDismissDriverCancelled={() => setDriverCancelled(false)}
            onDismissTripCompleted={() => setTripCompleted(false)}
          />

          <VStack className="mt-2 flex-1 items-center justify-center gap-2">
            <Ionicons name="time-outline" size={28} color="#737373" />
            <Text className="text-center text-muted-foreground">
              Ищем водителя…
            </Text>

            {cancelOrder.isError && (
              <Text className="text-center text-destructive">
                {cancelOrder.error.message}
              </Text>
            )}

            <Pressable
              onPress={handleCancel}
              disabled={cancelOrder.isPending}
              className="mt-4 items-center rounded-2xl border-[1.5px] border-destructive px-6 py-3"
            >
              <Text className="font-semibold text-destructive">
                {cancelOrder.isPending ? "Отменяем…" : "Отменить заказ"}
              </Text>
            </Pressable>
          </VStack>
        </VStack>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout floatingHeader>
      <CreateOrderMap onSuccess={() => currentOrder.refetch()} />

      {(driverCancelled || tripCompleted) && (
        <View
          pointerEvents="box-none"
          className="absolute inset-x-4 z-10 mt-3 gap-2"
          style={{ top: floatingHeaderHeight }}
        >
          <ClientOrderNotices
            floating
            driverCancelled={driverCancelled}
            tripCompleted={tripCompleted}
            onDismissDriverCancelled={() => setDriverCancelled(false)}
            onDismissTripCompleted={() => setTripCompleted(false)}
          />
        </View>
      )}
    </ScreenLayout>
  );
}
