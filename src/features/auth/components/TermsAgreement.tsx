import { useState } from "react";
import { Pressable, View } from "react-native";

import { AgreementCheckbox } from "@/components/common/AgreementCheckbox";
import { Text } from "@/components/ui/text";

import {
  LegalDocumentModal,
  type LegalDocument,
} from "./LegalDocumentModal";

type Props = {
  checked: boolean;
  onToggle: () => void;
};

export function TermsAgreement({ checked, onToggle }: Props) {
  const [openDocument, setOpenDocument] = useState<LegalDocument | null>(
    null,
  );

  return (
    <>
      <AgreementCheckbox checked={checked} onToggle={onToggle}>
        <View className="flex-row flex-wrap items-center gap-x-1.5 gap-y-1">
          <Text className="text-muted-foreground">Я согласен с</Text>
          <Pressable onPress={() => setOpenDocument("terms")} hitSlop={4}>
            <Text className="text-brand-700 underline">
              пользовательским соглашением
            </Text>
          </Pressable>
          <Text className="text-muted-foreground">и</Text>
          <Pressable onPress={() => setOpenDocument("privacy")} hitSlop={4}>
            <Text className="text-brand-700 underline">
              политикой конфиденциальности
            </Text>
          </Pressable>
        </View>
      </AgreementCheckbox>

      <LegalDocumentModal
        document={openDocument}
        onClose={() => setOpenDocument(null)}
      />
    </>
  );
}
