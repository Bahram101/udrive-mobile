import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/text";
import { COLORS } from "@/constants/theme";

import { getSavedAddressIcon } from "../savedAddresses.constants";
import type { SavedAddress } from "../savedAddresses.types";

type SavedAddressRowProps = {
  item: SavedAddress;
  onDeletePress: (item: SavedAddress) => void;
};

export function SavedAddressRow({ item, onDeletePress }: SavedAddressRowProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-muted p-4">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-100">
        <Ionicons
          name={getSavedAddressIcon(item.title)}
          size={20}
          color={COLORS.brand[800]}
        />
      </View>

      <View className="flex-1 gap-0.5">
        <Text className="text-base font-bold text-foreground">
          {item.title}
        </Text>
        <Text className="text-sm text-muted-foreground">{item.address}</Text>
      </View>

      <Pressable
        onPress={() => onDeletePress(item)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Удалить адрес ${item.title}`}
        className="h-9 w-9 items-center justify-center rounded-full active:bg-destructive/10"
      >
        <Ionicons name="trash-outline" size={20} color={COLORS.alert[600]} />
      </Pressable>
    </View>
  );
}
