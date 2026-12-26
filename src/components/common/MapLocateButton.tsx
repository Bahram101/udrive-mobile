import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable } from "react-native";

import { CARD_SHADOW, COLORS } from "@/constants/theme";

type MapLocateButtonProps = {
  onPress: () => void;
  isLoading?: boolean;
};

export function MapLocateButton({
  onPress,
  isLoading = false,
}: MapLocateButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={isLoading}
      accessibilityRole="button"
      accessibilityLabel="Моё местоположение"
      hitSlop={6}
      style={CARD_SHADOW}
      className="h-12 w-12 items-center justify-center rounded-full border border-border bg-card active:opacity-80"
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={COLORS.brand[700]} />
      ) : (
        <Ionicons name="locate" size={22} color={COLORS.brand[700]} />
      )}
    </Pressable>
  );
}
