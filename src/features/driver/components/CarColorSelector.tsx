import { View } from "react-native";

import AppButton from "@/components/common/AppButton";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";

export const CAR_COLORS = [
  "Белый",
  "Чёрный",
  "Серебристый",
  "Серый",
  "Синий",
  "Красный",
  "Зелёный",
  "Коричневый",
] as const;

type Props = {
  value: string | null;
  onChange: (color: string) => void;
  disabled?: boolean;
};

export function CarColorSelector({ value, onChange, disabled = false }: Props) {
  return (
    <VStack className="gap-2">
      <Text className="text-sm font-medium text-foreground">Цвет</Text>
      <View className="flex-row flex-wrap gap-2">
        {CAR_COLORS.map((color) => (
          <AppButton
            key={color}
            variant={value === color ? "default" : "outline"}
            isDisabled={disabled}
            onPress={() => onChange(color)}
          >
            {color}
          </AppButton>
        ))}
      </View>
    </VStack>
  );
}
