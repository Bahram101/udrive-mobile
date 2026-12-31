import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Switch,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/common/AppButton";
import AppInput from "@/components/common/AppInput";
import ConfirmSheet from "@/components/common/ConfirmSheet";
import PhoneInput from "@/components/common/PhoneInput";
import ScreenHeader from "@/components/common/ScreenHeader";
import Toast from "@/components/common/Toast";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { COLORS } from "@/constants/theme";
import { useGetMe } from "@/features/auth/hooks/useGetMe";
import {
  extractPhoneDigits,
  formatPhoneForDisplay,
  isValidKzPhone,
  toInternationalPhone,
} from "@/lib/phone";
import { useAuth } from "@/providers/AuthProvider";

import type { UpdateClientProfilePayload } from "../client.types";
import { useDeleteClientProfile } from "../hooks/useDeleteClientProfile";
import { useUpdateClientProfile } from "../hooks/useUpdateClientProfile";

const PHONE_DIGITS_LENGTH = 10;

export function ClientProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const {
    mutate: refreshMe,
    isError: isRefreshError,
    error: refreshError,
  } = useGetMe();

  const saveProfile = useUpdateClientProfile();
  const toggleShowContactPhone = useUpdateClientProfile();
  const deleteAccount = useDeleteClientProfile();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [contactDigitsDraft, setContactDigitsDraft] = useState<string | null>(
    null,
  );
  const [optimisticShowContact, setOptimisticShowContact] = useState<
    boolean | null
  >(null);
  const [isDeleteSheetOpen, setIsDeleteSheetOpen] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  function showSuccessToast(message: string) {
    setToast({ visible: true, message });
  }

  const name = nameDraft ?? user?.name ?? "";
  const trimmedName = name.trim();
  const hasNameChanged = trimmedName !== (user?.name ?? "").trim();
  const isNameEmpty = trimmedName.length === 0;

  const hasSavedContactPhone = Boolean(user?.contactPhone);
  const savedContactDigits = user?.contactPhone
    ? extractPhoneDigits(user.contactPhone)
    : "";
  const contactDigits = contactDigitsDraft ?? savedContactDigits;
  const hasContactChanged = contactDigits !== savedContactDigits;
  const isContactEmpty = contactDigits.length === 0;
  const isContactIncomplete =
    !isContactEmpty && contactDigits.length < PHONE_DIGITS_LENGTH;
  const isSameAsMainPhone =
    !isContactEmpty && toInternationalPhone(contactDigits) === user?.phone;
  // An empty field is valid: saving it removes the additional number.
  const isContactValid =
    isContactEmpty || (isValidKzPhone(contactDigits) && !isSameAsMainPhone);

  const canSave =
    (hasNameChanged || hasContactChanged) && !isNameEmpty && isContactValid;
  const isSaveDisabled =
    !canSave || saveProfile.isPending || toggleShowContactPhone.isPending;

  function handleNameChange(value: string) {
    setNameDraft(value);
    if (saveProfile.isError) saveProfile.reset();
  }

  function handleContactDigitsChange(digits: string) {
    if (saveProfile.isPending) return;
    setContactDigitsDraft(digits);
    // The keyboard covers the save button and validation text below the input.
    if (
      digits.length === PHONE_DIGITS_LENGTH &&
      contactDigits.length < PHONE_DIGITS_LENGTH
    ) {
      Keyboard.dismiss();
    }
    if (saveProfile.isError) saveProfile.reset();
  }

  function handleSave() {
    if (isSaveDisabled) return;
    Keyboard.dismiss();

    const payload: UpdateClientProfilePayload = {};
    if (hasNameChanged) payload.name = trimmedName;
    if (hasContactChanged) {
      payload.contactPhone = isContactEmpty
        ? null
        : toInternationalPhone(contactDigits);
    }

    saveProfile.mutate(payload, {
      onSuccess: () => {
        setNameDraft(null);
        setContactDigitsDraft(null);
        showSuccessToast("Изменения сохранены");
      },
    });
  }

  const effectiveShowContactPhone =
    optimisticShowContact ?? user?.showContactPhone ?? false;
  const isSwitchDisabled =
    !hasSavedContactPhone ||
    hasContactChanged ||
    saveProfile.isPending ||
    toggleShowContactPhone.isPending;

  function handleToggleShowContactPhone(nextValue: boolean) {
    if (isSwitchDisabled) return;
    setOptimisticShowContact(nextValue);
    toggleShowContactPhone.mutate(
      { showContactPhone: nextValue },
      {
        onSuccess: () => {
          setOptimisticShowContact(null);
          showSuccessToast(
            nextValue
              ? "Водитель увидит дополнительный номер"
              : "Водитель увидит основной номер",
          );
        },
        onError: () => {
          setOptimisticShowContact(null);
        },
      },
    );
  }

  function handleOpenDeleteSheet() {
    deleteAccount.reset();
    setIsDeleteSheetOpen(true);
  }

  function handleCloseDeleteSheet() {
    if (deleteAccount.isPending) return;
    setIsDeleteSheetOpen(false);
    deleteAccount.reset();
  }

  function handleConfirmDeleteAccount() {
    if (deleteAccount.isPending) return;
    deleteAccount.mutate(undefined, {
      onSuccess: () => {
        setIsDeleteSheetOpen(false);
        router.replace("/(auth)/phone");
      },
    });
  }

  return (
    <>
      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1 bg-background"
      >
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
          <VStack className="flex-1 justify-between gap-8">
            <VStack className="gap-6">
              <ScreenHeader
                title="Профиль"
                subtitle="Личные данные и контакты"
              />

              {isRefreshError && (
                <Text className="text-sm text-destructive">
                  {refreshError.message}
                </Text>
              )}

              {/* 1. Имя */}
              <VStack className="gap-3">
                <Text className="text-sm font-semibold text-foreground">
                  Имя
                </Text>
                <AppInput
                  placeholder="Ваше имя"
                  value={name}
                  onChangeText={handleNameChange}
                  editable={!saveProfile.isPending}
                />
                {isNameEmpty && (
                  <Text className="text-sm text-destructive">Введите имя</Text>
                )}
              </VStack>

              {/* 2. Основной номер */}
              <VStack className="gap-1.5 rounded-2xl border border-border bg-muted p-4">
                <Text className="text-xs text-muted-foreground">
                  Основной номер
                </Text>
                <Text className="text-base font-semibold text-foreground">
                  {user?.phone ? formatPhoneForDisplay(user.phone) : "—"}
                </Text>
                <Text className="text-xs text-muted-foreground">
                  Используется для входа
                </Text>
              </VStack>

              {/* 3. Дополнительный номер для связи */}
              <VStack className="gap-3">
                <Text className="text-sm font-semibold text-foreground">
                  Дополнительный номер для связи
                </Text>

                <View className="flex-row items-start gap-2">
                  <View className="flex-1">
                    <PhoneInput
                      value={contactDigits}
                      onChangeText={handleContactDigitsChange}
                    />
                  </View>

                  {!isContactEmpty && (
                    <Pressable
                      onPress={() => handleContactDigitsChange("")}
                      disabled={saveProfile.isPending}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Очистить дополнительный номер"
                      className="h-14 w-14 items-center justify-center rounded-2xl bg-muted"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={COLORS.alert[600]}
                      />
                    </Pressable>
                  )}
                </View>

                {isContactIncomplete && (
                  <Text className="text-sm text-muted-foreground">
                    Введите номер полностью или очистите поле
                  </Text>
                )}

                {isSameAsMainPhone && (
                  <Text className="text-sm text-destructive">
                    Дополнительный номер не должен совпадать с основным
                  </Text>
                )}

                {hasSavedContactPhone && isContactEmpty && (
                  <Text className="text-sm text-muted-foreground">
                    Номер будет удалён после сохранения
                  </Text>
                )}

                {saveProfile.isError && (
                  <Text className="text-sm text-destructive">
                    {saveProfile.error.message}
                  </Text>
                )}

                <AppButton
                  onPress={handleSave}
                  isDisabled={isSaveDisabled}
                  isLoading={saveProfile.isPending}
                >
                  Сохранить
                </AppButton>

                <VStack className="gap-1.5 pt-1">
                  <View className="flex-row items-center justify-between gap-3">
                    <Text className="flex-1 text-sm font-medium text-foreground">
                      Показывать водителю дополнительный номер вместо основного
                    </Text>

                    {toggleShowContactPhone.isPending && (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.brand[600]}
                      />
                    )}

                    <Switch
                      value={effectiveShowContactPhone}
                      onValueChange={handleToggleShowContactPhone}
                      disabled={isSwitchDisabled}
                      trackColor={{ false: "#d4d4d4", true: COLORS.brand[500] }}
                      thumbColor="#ffffff"
                      ios_backgroundColor="#d4d4d4"
                      accessibilityLabel="Показывать водителю дополнительный номер вместо основного"
                    />
                  </View>

                  <Text className="text-xs text-muted-foreground">
                    Водитель увидит этот номер при заказе, ваш основной номер
                    останется скрытым
                  </Text>

                  {toggleShowContactPhone.isError && (
                    <Text className="text-sm text-destructive">
                      {toggleShowContactPhone.error.message}
                    </Text>
                  )}
                </VStack>
              </VStack>
            </VStack>

            {/* 4. Удалить аккаунт */}
            <View className="items-center pt-4">
              <Pressable
                onPress={handleOpenDeleteSheet}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Удалить аккаунт"
              >
                <Text className="text-base font-medium text-destructive">
                  Удалить аккаунт
                </Text>
              </Pressable>
            </View>
          </VStack>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmSheet
        visible={isDeleteSheetOpen}
        title="Удалить аккаунт?"
        description="Это действие необратимо. Имя, номера и сохранённые адреса будут удалены, поездки останутся без личных данных."
        confirmLabel="Удалить аккаунт"
        isPending={deleteAccount.isPending}
        errorMessage={
          deleteAccount.isError ? deleteAccount.error.message : null
        }
        onConfirm={handleConfirmDeleteAccount}
        onClose={handleCloseDeleteSheet}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </>
  );
}
