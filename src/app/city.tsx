import { Ionicons } from "@expo/vector-icons";
import cn from "clsx";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHeader from "@/components/common/ScreenHeader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { CITIES } from "@/constants/cities";
import { COLORS } from "@/constants/theme";

export default function CityScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 24,
      }}
    >
      <VStack className="gap-6">
        <ScreenHeader title="Город" />

        <VStack className="gap-3">
          {CITIES.map((city) => (
            <View
              key={city.id}
              className={cn(
                "flex-row items-center justify-between rounded-2xl border p-4",
                city.isActive
                  ? "border-brand-500 bg-brand-50"
                  : "border-border bg-muted",
              )}
            >
              <VStack className="gap-0.5">
                <Text className="text-base font-semibold">{city.name}</Text>
                {city.isActive && (
                  <Text className="text-xs text-brand-700">Текущий город</Text>
                )}
              </VStack>

              {city.isActive && (
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={COLORS.brand[600]}
                />
              )}
            </View>
          ))}

          <Text className="text-sm text-muted-foreground">
            Сейчас uDrive работает только в Чундже. Новые города появятся позже.
          </Text>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
