import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { COLORS } from "@/constants/theme";

type Props = {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  children: ReactNode;
};

export function AgreementCheckbox({
  checked,
  onToggle,
  disabled = false,
  children,
}: Props) {
  return (
    <View className="flex-row items-start gap-2.5">
      <Pressable
        onPress={onToggle}
        disabled={disabled}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled }}
        className="pt-0.5"
      >
        <Ionicons
          name={checked ? "checkbox" : "square-outline"}
          size={22}
          color={checked ? COLORS.brand[600] : "#737373"}
        />
      </Pressable>

      <View className="flex-1">{children}</View>
    </View>
  );
}
