import { Ionicons } from "@expo/vector-icons";
import cn from "clsx";
import Constants from "expo-constants";
import { type ReactNode, useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ScreenHeader from "@/components/common/ScreenHeader";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  LEGAL_DOCUMENT_TITLES,
  LegalDocumentModal,
  type LegalDocument,
} from "@/features/auth/components/LegalDocumentModal";
import { usePermissionStatuses } from "@/hooks/usePermissionStatuses";

const DOCUMENTS: LegalDocument[] = ["terms", "privacy"];

function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <VStack className="gap-2">
      <Text className="text-sm font-semibold text-muted-foreground">
        {title}
      </Text>
      <View className="overflow-hidden rounded-2xl border border-border bg-muted">
        {children}
      </View>
    </VStack>
  );
}

function SettingsRow({
  label,
  value,
  isFirst,
  onPress,
}: {
  label: string;
  value?: ReactNode;
  isFirst: boolean;
  onPress: () => void;
}) {
  return (
    <>
      {!isFirst && <View className="h-px bg-border" />}
      <Pressable
        onPress={onPress}
        className="flex-row items-center justify-between p-4 active:opacity-70"
      >
        <Text className="text-base font-medium">{label}</Text>
        <View className="flex-row items-center gap-2">
          {value}
          <Ionicons name="chevron-forward" size={18} color="#737373" />
        </View>
      </Pressable>
    </>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [openDocument, setOpenDocument] = useState<LegalDocument | null>(null);
  const { locationGranted, notificationsGranted, isLoading } =
    usePermissionStatuses("foreground");

  const permissions = [
    {
      id: "notifications",
      label: "Уведомления",
      granted: notificationsGranted,
    },
    {
      id: "location",
      label: "Геолокация",
      granted: locationGranted,
    },
  ];

  const version = Constants.expoConfig?.version;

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
        <VStack className="flex-1 justify-between gap-8">
          <VStack className="gap-6">
            <ScreenHeader title="Настройки" />

            <SettingsSection title="Разрешения">
              {permissions.map((item, index) => (
                <SettingsRow
                  key={item.id}
                  label={item.label}
                  isFirst={index === 0}
                  onPress={() => void Linking.openSettings()}
                  value={
                    <Text
                      className={cn(
                        "text-sm font-medium",
                        isLoading
                          ? "text-muted-foreground"
                          : item.granted
                            ? "text-success-600"
                            : "text-alert-600",
                      )}
                    >
                      {isLoading
                        ? "Проверка..."
                        : item.granted
                          ? "Включено"
                          : "Выключено"}
                    </Text>
                  }
                />
              ))}
            </SettingsSection>

            <SettingsSection title="Документы">
              {DOCUMENTS.map((document, index) => (
                <SettingsRow
                  key={document}
                  label={LEGAL_DOCUMENT_TITLES[document]}
                  isFirst={index === 0}
                  onPress={() => setOpenDocument(document)}
                />
              ))}
            </SettingsSection>
          </VStack>

          <Text className="text-center text-xs text-muted-foreground">
            {version ? `Версия ${version}` : "Версия неизвестна"}
          </Text>
        </VStack>
      </ScrollView>

      <LegalDocumentModal
        document={openDocument}
        onClose={() => setOpenDocument(null)}
      />
    </>
  );
}
