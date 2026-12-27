import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/common/AppButton";
import AppInput from "@/components/common/AppInput";
import ScreenHeader from "@/components/common/ScreenHeader";
import Toast from "@/components/common/Toast";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { UpdateDriverProfilePayload } from "@/features/driver/driver.types";
import { useDriverProfile } from "@/features/driver/hooks/useDriverProfile";
import { useUpdateDriverProfile } from "@/features/driver/hooks/useUpdateDriverProfile";
import { formatPhoneForDisplay } from "@/lib/phone";
import { useAuth } from "@/providers/AuthProvider";

const CAR_COLORS = [
  "Белый",
  "Чёрный",
  "Серебристый",
  "Серый",
  "Синий",
  "Красный",
  "Зелёный",
  "Коричневый",
] as const;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const hasDriver = Boolean(user?.driver);

  const profile = useDriverProfile(hasDriver);
  const updateProfile = useUpdateDriverProfile();

  const [carBrandDraft, setCarBrand] = useState<string | null>(null);
  const [carModelDraft, setCarModel] = useState<string | null>(null);
  const [carColorDraft, setCarColor] = useState<string | null | undefined>(
    undefined,
  );
  const [emailDraft, setEmail] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const carBrand = carBrandDraft ?? profile.data?.carBrand ?? "";
  const carModel = carModelDraft ?? profile.data?.carModel ?? "";
  const carColor =
    carColorDraft !== undefined
      ? carColorDraft
      : (profile.data?.carColor ?? null);
  const email = emailDraft ?? profile.data?.email ?? user?.email ?? "";

  function handleSubmit() {
    const payload: UpdateDriverProfilePayload = {};
    const initial = profile.data;

    if (hasDriver) {
      const trimmedBrand = carBrand.trim();
      if (trimmedBrand && trimmedBrand !== (initial?.carBrand ?? "")) {
        payload.carBrand = trimmedBrand;
      }

      const trimmedModel = carModel.trim();
      if (trimmedModel && trimmedModel !== (initial?.carModel ?? "")) {
        payload.carModel = trimmedModel;
      }

      if (carColor && carColor !== (initial?.carColor ?? null)) {
        payload.carColor = carColor;
      }
    }

    const trimmedEmail = email.trim();
    const initialEmail = initial?.email ?? user?.email ?? "";
    if (trimmedEmail !== initialEmail) {
      payload.email = trimmedEmail;
    }

    updateProfile.mutate(payload, {
      onSuccess: () => {
        setCarBrand(null);
        setCarModel(null);
        setCarColor(undefined);
        setEmail(null);
        setShowSuccessToast(true);
      },
    });
  }

  return (
    <>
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
          <ScreenHeader
            title="Профиль"
            subtitle={
              hasDriver
                ? "Данные автомобиля и контактный email"
                : "Контактные данные профиля"
            }
          />

          <VStack className="gap-3 rounded-2xl border border-border bg-muted p-4">
            <VStack className="gap-0.5">
              <Text className="text-xs text-muted-foreground">Имя</Text>
              <Text className="text-base font-semibold">
                {user?.name || "—"}
              </Text>
            </VStack>

            <View className="h-px bg-border" />

            <VStack className="gap-0.5">
              <Text className="text-xs text-muted-foreground">Телефон</Text>
              <Text className="text-base font-semibold">
                {user?.phone ? formatPhoneForDisplay(user.phone) : "—"}
              </Text>
            </VStack>
          </VStack>

          {hasDriver && profile.isLoading ? (
            <Text className="text-muted-foreground">Загрузка...</Text>
          ) : (
            <VStack className="gap-4">
              {updateProfile.isError && (
                <Text className="text-destructive">
                  {updateProfile.error.message}
                </Text>
              )}

              {hasDriver && (
                <>
                  <AppInput
                    placeholder="Марка"
                    value={carBrand}
                    onChangeText={setCarBrand}
                  />

                  <AppInput
                    placeholder="Модель"
                    value={carModel}
                    onChangeText={setCarModel}
                  />

                  <VStack className="gap-2">
                    <Text className="text-muted-foreground">Цвет</Text>
                    <View className="flex-row flex-wrap gap-2">
                      {CAR_COLORS.map((color) => (
                        <AppButton
                          key={color}
                          variant={carColor === color ? "default" : "outline"}
                          onPress={() => setCarColor(color)}
                        >
                          {color}
                        </AppButton>
                      ))}
                    </View>
                  </VStack>
                </>
              )}

              <AppInput
                placeholder="Email (необязательно)"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <AppButton
                onPress={handleSubmit}
                isDisabled={updateProfile.isPending}
                isLoading={updateProfile.isPending}
              >
                Сохранить
              </AppButton>
            </VStack>
          )}
        </VStack>
      </ScrollView>

      <Toast
        visible={showSuccessToast}
        message="Профиль успешно сохранён"
        onHide={() => setShowSuccessToast(false)}
      />
    </>
  );
}
