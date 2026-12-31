import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, View } from "react-native";

import ScreenLayout, {
  useFloatingHeaderHeight,
} from "@/components/common/ScreenLayout";
import { AccessRestrictedBanner } from "@/features/driver/components/AccessRestrictedBanner";
import { AccessRestrictedSheet } from "@/features/driver/components/AccessRestrictedSheet";
import { DriverIdleMap } from "@/features/driver/components/DriverIdleMap";
import { OnlineToggle } from "@/features/driver/components/OnlineToggle";
import { useDriverAccessChecklist } from "@/features/driver/hooks/useDriverAccessChecklist";
import { useDriverStatus } from "@/features/driver/hooks/useDriverStatus";
import { DriverClientContact } from "@/features/orders/components/DriverClientContact";
import { DriverOrderStatusAction } from "@/features/orders/components/DriverOrderStatusAction";
import { OrderMap } from "@/features/orders/components/OrderMap";
import { OrderSheet } from "@/features/orders/components/OrderSheet";
import { useCurrentOrder } from "@/features/orders/hooks/useCurrentOrder";
import { useCancelDriverOrder } from "@/features/orders/hooks/useDriverOrderActions";

export default function DriverOrderFeedScreen() {
  const driverStatus = useDriverStatus();
  const isOnline = driverStatus.data?.driver.isOnline ?? false;
  const currentOrder = useCurrentOrder("driver");
  const cancelOrder = useCancelDriverOrder();
  const {
    hasBlockers,
    hasHardBlockers,
    isLoading: isChecklistLoading,
  } = useDriverAccessChecklist();
  const showAccessBanner = !isChecklistLoading && hasBlockers;
  const [isAccessSheetOpen, setIsAccessSheetOpen] = useState(false);
  const floatingHeaderHeight = useFloatingHeaderHeight();

  const handleCancel = () => {
    if (!currentOrder.data) return;

    cancelOrder.mutate(currentOrder.data.id, {
      onSuccess: () => currentOrder.refetch(),
    });
  };

  const settingsButton = (
    <Pressable hitSlop={8}>
      <Ionicons name="settings-outline" size={22} color="#0a0a0a" />
    </Pressable>
  );

  return (
    <ScreenLayout
      floatingHeader
      topBarCenter={<OnlineToggle />}
      topBarRight={settingsButton}
    >
      {showAccessBanner && (
        <View style={{ marginTop: floatingHeaderHeight }}>
          <AccessRestrictedBanner
            hasBlockers={showAccessBanner}
            hasHardBlockers={hasHardBlockers}
            onPress={() => setIsAccessSheetOpen(true)}
          />
        </View>
      )}

      {currentOrder.data ? (
        <>
          <OrderMap order={currentOrder.data} role="driver" />

          <OrderSheet
            order={currentOrder.data}
            onCancel={handleCancel}
            isCancelling={cancelOrder.isPending}
            cancelErrorMessage={cancelOrder.error?.message}
          >
            {currentOrder.data.clientContact && (
              <DriverClientContact
                clientContact={currentOrder.data.clientContact}
              />
            )}
            <DriverOrderStatusAction
              order={currentOrder.data}
              onUpdated={() => currentOrder.refetch()}
            />
          </OrderSheet>
        </>
      ) : (
        <DriverIdleMap isOnline={isOnline} />
      )}

      <AccessRestrictedSheet
        visible={isAccessSheetOpen}
        onClose={() => setIsAccessSheetOpen(false)}
      />
    </ScreenLayout>
  );
}
