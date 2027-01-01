import { Ionicons } from "@expo/vector-icons";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { COLORS } from "@/constants/theme";

import { SwitchToClientButton } from "./SwitchToClientButton";

export function DriverPendingScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 24,
      }}
    >
      <VStack className="items-center gap-6">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-brand-100">
          <Ionicons name="time-outline" size={44} color={COLORS.brand[600]} />
        </View>

        <VStack className="items-center gap-2">
          <Heading size="2xl" className="text-center">
            Анкета на проверке
          </Heading>
          <Text className="text-center text-base text-muted-foreground">
            Ваша анкета отправлена на проверку. Мы уведомим вас после
            подтверждения
          </Text>
        </VStack>

        <View className="w-full pt-2">
          <SwitchToClientButton />
        </View>
      </VStack>
    </ScrollView>
  );
}
