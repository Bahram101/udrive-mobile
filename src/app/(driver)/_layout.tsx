import { useEffect } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/common/AppButton";
import AppTabs, { type AppTab } from "@/components/common/AppTabs";
import Loader from "@/components/ui/Loader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { DriverApplicationScreen } from "@/features/driver/components/DriverApplicationScreen";
import { DriverPendingScreen } from "@/features/driver/components/DriverPendingScreen";
import { SwitchToClientButton } from "@/features/driver/components/SwitchToClientButton";
import { useDriverApplication } from "@/features/driver/hooks/useDriverApplication";
import { stopLocationTracking } from "@/features/driver/services/locationTask";
import { useRegisterPushToken } from "@/features/notifications/hooks/useRegisterPushToken";
import { useAuth } from "@/providers/AuthProvider";

const DRIVER_TABS: readonly AppTab[] = [
  { name: "home", title: "Лента заказов", icon: "list-outline" },
  { name: "statistics", title: "Статистика", icon: "grid-outline" },
  { name: "wallet", title: "Кошелёк", icon: "wallet-outline" },
];

export default function DriverLayout() {
  useRegisterPushToken();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isDriver = user?.role === "DRIVER";
  const application = useDriverApplication(isDriver);
  const status = application.data?.status;

  // Access can be revoked while the driver is on the line.
  useEffect(() => {
    if (status && status !== "APPROVED") void stopLocationTracking();
  }, [status]);

  if (!isDriver) {
    return <Loader color="black" />;
  }

  const cachedStatus = user.driver?.applicationStatus;

  if (
    status === "APPROVED" ||
    (!application.data && cachedStatus === "APPROVED")
  ) {
    return <AppTabs tabs={DRIVER_TABS} />;
  }

  if (application.isError && !application.data) {
    return (
      <View
        className="flex-1 justify-center bg-background px-6"
        style={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <VStack className="gap-4">
          <VStack className="gap-2">
            <Text className="text-center text-xl font-bold text-foreground">
              Не удалось загрузить анкету
            </Text>
            <Text className="text-center text-sm text-destructive">
              {application.error.message}
            </Text>
          </VStack>

          <AppButton
            onPress={() => void application.refetch()}
            isDisabled={application.isFetching}
            isLoading={application.isFetching}
          >
            Повторить
          </AppButton>

          <SwitchToClientButton />
        </VStack>
      </View>
    );
  }

  if (!application.data) {
    return (
      <View className="flex-1 bg-background">
        <Loader color="black" />
      </View>
    );
  }

  if (status === "PENDING") {
    return <DriverPendingScreen />;
  }

  return <DriverApplicationScreen application={application.data} mode="gate" />;
}
