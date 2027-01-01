import { Redirect } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/common/AppButton";
import ScreenHeader from "@/components/common/ScreenHeader";
import Loader from "@/components/ui/Loader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { DriverApplicationScreen } from "@/features/driver/components/DriverApplicationScreen";
import { useDriverApplication } from "@/features/driver/hooks/useDriverApplication";
import { useAuth } from "@/providers/AuthProvider";

export default function EditDriverApplicationRoute() {
  const insets = useSafeAreaInsets();
  const { user, isLoading } = useAuth();
  const isDriver = user?.role === "DRIVER";
  const application = useDriverApplication(isDriver);

  if (isLoading) {
    return <Loader color="black" />;
  }

  if (!isDriver) {
    return <Redirect href="/" />;
  }

  if (application.data?.status === "PENDING") {
    return <Redirect href="/(driver)/home" />;
  }

  if (application.isError && !application.data) {
    return (
      <View
        className="flex-1 bg-background px-6"
        style={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <VStack className="gap-6">
          <ScreenHeader title="Изменение данных авто" />
          <Text className="text-sm text-destructive">
            {application.error.message}
          </Text>
          <AppButton
            onPress={() => void application.refetch()}
            isDisabled={application.isFetching}
            isLoading={application.isFetching}
          >
            Повторить
          </AppButton>
        </VStack>
      </View>
    );
  }

  if (!application.data) {
    return (
      <View
        className="flex-1 bg-background px-6"
        style={{ paddingTop: insets.top + 16 }}
      >
        <ScreenHeader title="Изменение данных авто" />
        <Loader color="black" />
      </View>
    );
  }

  return <DriverApplicationScreen application={application.data} mode="edit" />;
}
