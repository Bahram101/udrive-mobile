import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  layout?: "stacked" | "inline";
};

export default function ScreenHeader({
  title,
  subtitle,
  layout = "stacked",
}: ScreenHeaderProps) {
  const router = useRouter();

  const backButton = (
    <Pressable
      onPress={() => router.back()}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Назад"
      className="h-10 w-10 items-center justify-center rounded-full bg-muted"
    >
      <Ionicons name="arrow-back" size={24} color="#0a0a0a" />
    </Pressable>
  );

  if (layout === "inline") {
    return (
      <View className="flex-row items-center gap-3">
        {backButton}
        <View className="flex-1">
          <Heading size="xl">{title}</Heading>
          {subtitle && (
            <Text className="text-sm text-muted-foreground">{subtitle}</Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <VStack className="gap-4">
      <View className="flex-row">{backButton}</View>

      <VStack className="gap-1.5">
        <Heading size="2xl">{title}</Heading>
        {subtitle && <Text className="text-muted-foreground">{subtitle}</Text>}
      </VStack>
    </VStack>
  );
}
