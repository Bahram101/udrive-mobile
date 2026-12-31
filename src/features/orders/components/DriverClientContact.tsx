import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Linking, Pressable, View } from "react-native";

import { Text } from "@/components/ui/text";
import { COLORS } from "@/constants/theme";
import { formatPhoneForDisplay } from "@/lib/phone";

import type { OrderClientContact } from "../orders.types";

type DriverClientContactProps = {
  clientContact: OrderClientContact;
};

export function DriverClientContact({
  clientContact,
}: DriverClientContactProps) {
  const [callError, setCallError] = useState<string | null>(null);

  async function handleCall() {
    setCallError(null);
    const phone = clientContact.phone.trim();
    if (!phone) {
      setCallError("Номер клиента недоступен");
      return;
    }

    try {
      await Linking.openURL(`tel:${phone}`);
    } catch {
      setCallError("Не удалось открыть приложение для звонка");
    }
  }

  return (
    <View className="gap-2 rounded-2xl border border-border bg-muted px-4 py-3">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text className="text-xs text-muted-foreground">Клиент</Text>
          <Text className="text-sm font-semibold text-foreground">
            {clientContact.name}
          </Text>
          <Text className="text-sm text-muted-foreground">
            {formatPhoneForDisplay(clientContact.phone)}
          </Text>
        </View>

        <Pressable
          onPress={() => void handleCall()}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Позвонить клиенту ${clientContact.name}`}
          className="h-11 w-11 items-center justify-center rounded-full bg-brand-400"
        >
          <Ionicons name="call" size={20} color={COLORS.brand[950]} />
        </Pressable>
      </View>

      {callError && (
        <Text className="text-xs text-destructive">{callError}</Text>
      )}
    </View>
  );
}
