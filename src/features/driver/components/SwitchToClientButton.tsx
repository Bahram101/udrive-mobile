import { useRouter } from "expo-router";
import type { ComponentProps } from "react";

import AppButton from "@/components/common/AppButton";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useSwitchRole } from "@/features/auth/hooks/useSwitchRole";

type Props = {
  variant?: ComponentProps<typeof AppButton>["variant"];
  className?: string;
};

export function SwitchToClientButton({
  variant = "outline",
  className,
}: Props) {
  const router = useRouter();
  const switchRole = useSwitchRole();

  function handlePress() {
    if (switchRole.isPending) return;
    switchRole.mutate(undefined, {
      onSuccess: () => {
        router.replace("/(client)/home");
      },
    });
  }

  return (
    <VStack className="gap-2">
      {switchRole.isError && (
        <Text className="text-center text-sm text-destructive">
          {switchRole.error.message}
        </Text>
      )}

      <AppButton
        variant={variant}
        className={className}
        onPress={handlePress}
        isDisabled={switchRole.isPending}
        isLoading={switchRole.isPending}
      >
        Вернуться в режим пассажира
      </AppButton>
    </VStack>
  );
}
