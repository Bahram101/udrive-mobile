import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/common/AppButton";
import AppInput from "@/components/common/AppInput";
import ScreenHeader from "@/components/common/ScreenHeader";
import Toast from "@/components/common/Toast";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { UpdateDriverProfilePayload } from "@/features/driver/driver.types";
import { useDriverApplication } from "@/features/driver/hooks/useDriverApplication";
import { useDriverProfile } from "@/features/driver/hooks/useDriverProfile";
import { useUpdateDriverProfile } from "@/features/driver/hooks/useUpdateDriverProfile";
import { formatPhoneForDisplay } from "@/lib/phone";
import { useAuth } from "@/providers/AuthProvider";

export function DriverProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const hasDriver = Boolean(user?.driver);

  const profile = useDriverProfile(hasDriver);
  const application = useDriverApplication(hasDriver);
  const updateProfile = useUpdateDriverProfile();

  const [emailDraft, setEmail] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const carBrand =
    application.data?.carBrand ?? profile.data?.carBrand ?? null;
  const carModel =
    application.data?.carModel ?? profile.data?.carModel ?? null;
  const carColor =
    application.data?.carColor ?? profile.data?.carColor ?? null;
  const carNumber = application.data?.carNumber ?? null;
  const isPendingReview = application.data?.status === "PENDING";
  const carFields = [
    { label: "Марка", value: carBrand },
    { label: "Модель", value: carModel },
    { label: "Цвет", value: carColor },
    { label: "Государственный номер", value: carNumber },
  ];

  const email = emailDraft ?? profile.data?.email ?? user?.email ?? "";

  function handleSubmit() {
    const payload: UpdateDriverProfilePayload = {};
    const trimmedEmail = email.trim();
    const initialEmail = profile.data?.email ?? user?.email ?? "";
    if (trimmedEmail !== initialEmail) {
      payload.email = trimmedEmail;
    }

    updateProfile.mutate(payload, {
      onSuccess: () => {
        setEmail(null);
        setShowSuccessToast(true);
      },
    });
  }

  return (
    <>
      <KeyboardAvoidingView behavior="padding" className="flex-1 bg-background">
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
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

            {hasDriver && (profile.isLoading || application.isLoading) ? (
              <Text className="text-muted-foreground">Загрузка...</Text>
            ) : (
              <VStack className="gap-4">
                {hasDriver && (
                  <VStack className="gap-3">
                    <VStack className="gap-3 rounded-2xl border border-border bg-muted p-4">
                      {carFields.map((field, index) => (
                        <View key={field.label} className="gap-3">
                          {index > 0 && <View className="h-px bg-border" />}
                          <VStack className="gap-0.5">
                            <Text className="text-xs text-muted-foreground">
                              {field.label}
                            </Text>
                            <Text className="text-base font-semibold">
                              {field.value || "—"}
                            </Text>
                          </VStack>
                        </View>
                      ))}
                    </VStack>

                    {isPendingReview ? (
                      <Text className="text-sm text-muted-foreground">
                        Анкета на проверке — изменение данных автомобиля
                        временно недоступно.
                      </Text>
                    ) : (
                      <AppButton
                        variant="outline"
                        onPress={() => router.push("/driver-application")}
                      >
                        Изменить данные автомобиля
                      </AppButton>
                    )}
                  </VStack>
                )}

                {updateProfile.isError && (
                  <Text className="text-destructive">
                    {updateProfile.error.message}
                  </Text>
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
      </KeyboardAvoidingView>

      <Toast
        visible={showSuccessToast}
        message="Профиль успешно сохранён"
        onHide={() => setShowSuccessToast(false)}
      />
    </>
  );
}
