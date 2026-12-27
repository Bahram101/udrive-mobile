import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHeader from "@/components/common/ScreenHeader";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { COLORS } from "@/constants/theme";

export default function SupportScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-background px-6"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 24,
      }}
    >
      <ScreenHeader title="Поддержка" />

      <VStack className="flex-1 items-center justify-center gap-3 px-4">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-100">
          <Ionicons
            name="help-circle-outline"
            size={34}
            color={COLORS.brand[700]}
          />
        </View>

        <Heading size="xl" className="text-center">
          Служба поддержки
        </Heading>

        <Text className="text-center text-sm text-muted-foreground">
          Скоро здесь появится связь с поддержкой. Мы сообщим, когда раздел
          заработает.
        </Text>
      </VStack>
    </View>
  );
}
