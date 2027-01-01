import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AgreementCheckbox } from "@/components/common/AgreementCheckbox";
import AppButton from "@/components/common/AppButton";
import AppInput from "@/components/common/AppInput";
import ScreenHeader from "@/components/common/ScreenHeader";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { COLORS } from "@/constants/theme";
import { LegalDocumentModal } from "@/features/auth/components/LegalDocumentModal";
import { useAuth } from "@/providers/AuthProvider";

import type { DriverApplication } from "../driver.types";
import { useSubmitDriverApplication } from "../hooks/useSubmitDriverApplication";
import { isValidKzCarNumber, normalizeCarNumber } from "../utils/carNumber";
import { CarColorSelector } from "./CarColorSelector";
import { SwitchToClientButton } from "./SwitchToClientButton";

const MAX_TEXT_LENGTH = 50;
const IIN_LENGTH = 12;

type Props = {
  application: DriverApplication;
  mode: "gate" | "edit";
};

export function DriverApplicationScreen({ application, mode }: Props) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const submit = useSubmitDriverApplication();

  const [lastName, setLastName] = useState(application.lastName ?? "");
  const [firstName, setFirstName] = useState(
    application.firstName || user?.name || "",
  );
  const [iin, setIin] = useState(application.iin ?? "");
  const [carBrand, setCarBrand] = useState(application.carBrand ?? "");
  const [carModel, setCarModel] = useState(application.carModel ?? "");
  const [carColor, setCarColor] = useState<string | null>(
    application.carColor ?? null,
  );
  const [carNumber, setCarNumber] = useState(application.carNumber ?? "");
  const [agreementAccepted, setAgreementAccepted] = useState(false);
  const [isAgreementOpen, setIsAgreementOpen] = useState(false);

  const trimmedLastName = lastName.trim();
  const trimmedFirstName = firstName.trim();
  const trimmedCarBrand = carBrand.trim();
  const trimmedCarModel = carModel.trim();
  const normalizedCarNumber = normalizeCarNumber(carNumber);

  const isLastNameValid =
    trimmedLastName.length >= 1 && trimmedLastName.length <= MAX_TEXT_LENGTH;
  const isFirstNameValid =
    trimmedFirstName.length >= 1 && trimmedFirstName.length <= MAX_TEXT_LENGTH;
  const isIinValid = /^\d{12}$/.test(iin);
  const isIinIncomplete = iin.length > 0 && iin.length < IIN_LENGTH;
  const isCarBrandValid =
    trimmedCarBrand.length >= 1 && trimmedCarBrand.length <= MAX_TEXT_LENGTH;
  const isCarModelValid =
    trimmedCarModel.length >= 1 && trimmedCarModel.length <= MAX_TEXT_LENGTH;
  const isCarColorValid = Boolean(carColor);
  const isCarNumberValid = isValidKzCarNumber(normalizedCarNumber);
  const isCarNumberInvalid = carNumber.length > 0 && !isCarNumberValid;

  const isFormValid =
    isLastNameValid &&
    isFirstNameValid &&
    isIinValid &&
    isCarBrandValid &&
    isCarModelValid &&
    isCarColorValid &&
    isCarNumberValid &&
    agreementAccepted;

  function clearSubmitError() {
    if (submit.isError) submit.reset();
  }

  function handleIinChange(value: string) {
    setIin(value.replace(/\D/g, "").slice(0, IIN_LENGTH));
    clearSubmitError();
  }

  function handleCarNumberChange(value: string) {
    setCarNumber(normalizeCarNumber(value));
    clearSubmitError();
  }

  function handleSubmit() {
    if (!isFormValid || !carColor || submit.isPending) return;
    Keyboard.dismiss();

    submit.mutate({
      lastName: trimmedLastName,
      firstName: trimmedFirstName,
      iin,
      carBrand: trimmedCarBrand,
      carModel: trimmedCarModel,
      carColor,
      carNumber: normalizedCarNumber,
      agreementAccepted: true,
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
            {mode === "edit" ? (
              <ScreenHeader
                title="Изменение данных авто"
                subtitle="Обновите сведения для повторной проверки"
              />
            ) : (
              <VStack className="gap-1.5">
                <Heading size="2xl">Анкета водителя</Heading>
                <Text className="text-muted-foreground">
                  Заполните данные о себе и автомобиле, чтобы принимать заказы
                </Text>
              </VStack>
            )}

            {mode === "edit" && (
              <View className="flex-row items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
                <Ionicons
                  name="information-circle"
                  size={22}
                  color="#b45309"
                />
                <Text className="flex-1 text-sm text-amber-900">
                  После отправки новых данных вы не сможете принимать заказы,
                  пока не завершится повторная проверка.
                </Text>
              </View>
            )}

            {mode === "gate" && application.status === "REJECTED" && (
              <View className="flex-row items-start gap-3 rounded-2xl border border-alert-600/30 bg-alert-50 p-4">
                <Ionicons
                  name="alert-circle"
                  size={22}
                  color={COLORS.alert[600]}
                />
                <VStack className="flex-1 gap-1">
                  <Text className="text-sm font-semibold text-alert-700">
                    Анкета отклонена
                  </Text>
                  <Text className="text-sm text-alert-700">
                    {application.rejectionReason ||
                      "Проверьте данные и отправьте анкету повторно."}
                  </Text>
                </VStack>
              </View>
            )}

            <VStack className="gap-4">
              <VStack className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">
                  Фамилия
                </Text>
                <AppInput
                  placeholder="Фамилия"
                  value={lastName}
                  onChangeText={(value) => {
                    setLastName(value);
                    clearSubmitError();
                  }}
                  maxLength={MAX_TEXT_LENGTH}
                  autoCapitalize="words"
                  editable={!submit.isPending}
                />
              </VStack>

              <VStack className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">Имя</Text>
                <AppInput
                  placeholder="Имя"
                  value={firstName}
                  onChangeText={(value) => {
                    setFirstName(value);
                    clearSubmitError();
                  }}
                  maxLength={MAX_TEXT_LENGTH}
                  autoCapitalize="words"
                  editable={!submit.isPending}
                />
              </VStack>

              <VStack className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">ИИН</Text>
                <AppInput
                  placeholder="12 цифр ИИН"
                  value={iin}
                  onChangeText={handleIinChange}
                  keyboardType="number-pad"
                  maxLength={IIN_LENGTH}
                  editable={!submit.isPending}
                />
                {isIinIncomplete && (
                  <Text className="text-xs text-muted-foreground">
                    Введите 12 цифр ИИН ({iin.length}/{IIN_LENGTH})
                  </Text>
                )}
              </VStack>

              <VStack className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">
                  Марка
                </Text>
                <AppInput
                  placeholder="Например, Toyota"
                  value={carBrand}
                  onChangeText={(value) => {
                    setCarBrand(value);
                    clearSubmitError();
                  }}
                  maxLength={MAX_TEXT_LENGTH}
                  autoCapitalize="words"
                  editable={!submit.isPending}
                />
              </VStack>

              <VStack className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">
                  Модель
                </Text>
                <AppInput
                  placeholder="Например, Camry"
                  value={carModel}
                  onChangeText={(value) => {
                    setCarModel(value);
                    clearSubmitError();
                  }}
                  maxLength={MAX_TEXT_LENGTH}
                  autoCapitalize="words"
                  editable={!submit.isPending}
                />
              </VStack>

              <CarColorSelector
                value={carColor}
                onChange={(color) => {
                  setCarColor(color);
                  clearSubmitError();
                }}
                disabled={submit.isPending}
              />

              <VStack className="gap-1.5">
                <Text className="text-sm font-medium text-foreground">
                  Государственный номер
                </Text>
                <AppInput
                  placeholder="123ABC05"
                  value={carNumber}
                  onChangeText={handleCarNumberChange}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={10}
                  editable={!submit.isPending}
                />
                {isCarNumberInvalid && (
                  <Text className="text-xs text-destructive">
                    Введите корректный госномер, например 123ABC05
                  </Text>
                )}
              </VStack>

              <View className="pt-1">
                <AgreementCheckbox
                  checked={agreementAccepted}
                  onToggle={() => setAgreementAccepted((v) => !v)}
                  disabled={submit.isPending}
                >
                  <Text className="text-sm leading-5 text-muted-foreground">
                    Я принимаю условия{" "}
                    <Text
                      onPress={() => setIsAgreementOpen(true)}
                      className="text-sm leading-5 text-brand-700 underline"
                    >
                      договора об ответственности
                    </Text>{" "}
                    и подтверждаю, что самостоятельно несу полную
                    ответственность за соблюдение ПДД, наличие документов и
                    безопасность пассажиров
                  </Text>
                </AgreementCheckbox>
              </View>

              {submit.isError && (
                <Text className="text-sm text-destructive">
                  {submit.error.message}
                </Text>
              )}

              <AppButton
                onPress={handleSubmit}
                isDisabled={!isFormValid || submit.isPending}
                isLoading={submit.isPending}
              >
                Отправить на проверку
              </AppButton>

              {mode === "gate" && <SwitchToClientButton />}
            </VStack>
          </VStack>
        </ScrollView>
      </KeyboardAvoidingView>

      <LegalDocumentModal
        document={isAgreementOpen ? "driverAgreement" : null}
        onClose={() => setIsAgreementOpen(false)}
      />
    </>
  );
}
