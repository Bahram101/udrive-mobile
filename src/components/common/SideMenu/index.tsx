import { Ionicons } from "@expo/vector-icons";
import { LogOut } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import AppButton from "@/components/common/AppButton";
import { Text } from "@/components/ui/text";
import { useAuth } from "@/providers/AuthProvider";

import { useLogout } from "@/features/auth/hooks/useLogout";
import { useSwitchRole } from "@/features/auth/hooks/useSwitchRole";
import { useRouter } from "expo-router";
import { MENU_ITEMS } from "./menuItems";

const PANEL_WIDTH = Math.min(Dimensions.get("window").width * 0.82, 320);
const ANIMATION_DURATION = 220;

const PANEL_SHADOW = {
  shadowColor: "#000",
  shadowOffset: { width: 4, height: 0 },
  shadowOpacity: 0.15,
  shadowRadius: 12,
  elevation: 16,
};

type SideMenuProps = {
  visible: boolean;
  onClose: () => void;
};

export default function SideMenu({ visible, onClose }: SideMenuProps) {
  const { user } = useAuth();
  const router = useRouter();
  const logout = useLogout();
  const switchRole = useSwitchRole();

  const [mounted, setMounted] = useState(false);
  const translateX = useSharedValue(-PANEL_WIDTH);

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      translateX.value = withTiming(0, { duration: ANIMATION_DURATION });
    } else {
      translateX.value = withTiming(
        -PANEL_WIDTH,
        { duration: ANIMATION_DURATION },
        (finished) => {
          if (finished) runOnJS(setMounted)(false);
        },
      );
    }
  }, [visible, translateX]);

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-PANEL_WIDTH, 0], [0, 1]),
  }));

  if (!mounted) return null;

  const isDriver = user?.role === "DRIVER";
  const roleSwitchLabel = isDriver ? "Стать клиентом" : "Стать водителем";

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => router.replace("/(auth)/phone"),
    });
  }

  function handleSwitchRole() {
    switchRole.mutate(undefined, {
      onSuccess: (nextUser) => {
        onClose();
        router.replace(
          nextUser.role === "DRIVER" ? "/(driver)/home" : "/(client)/home",
        );
      },
    });
  }

  return (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1 flex-row">
        <Animated.View
          // Без растеризации iOS пересчитывает путь тени на каждый кадр
          // transform-анимации, и тень справа визуально "тащится" за панелью.
          shouldRasterizeIOS
          renderToHardwareTextureAndroid
          style={[{ width: PANEL_WIDTH }, PANEL_SHADOW, panelStyle]}
          className="gap-2 bg-background pb-8 pt-16 px-5"
        >
          <Pressable
            onPress={() => {
              onClose();
              router.push("/profile");
            }}
            className="mb-2 flex-row items-center justify-between"
          >
            <View className="flex-row items-center gap-3">
              {user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="h-12 w-12 rounded-full"
                />
              ) : (
                <View className="h-12 w-12 items-center justify-center rounded-full bg-brand-100">
                  <Text className="text-lg font-bold text-brand-800">
                    {user?.name?.[0]?.toUpperCase() ?? "?"}
                  </Text>
                </View>
              )}
              <View>
                <Text className="text-base font-bold">{user?.name}</Text>
                {user?.rating != null && (
                  <Text className="text-xs text-muted-foreground">
                    ★ {user.rating.toFixed(1)}
                  </Text>
                )}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#737373" />
          </Pressable>

          <View className="h-px bg-border" />

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {MENU_ITEMS.map((item) => {
              const { href } = item;
              return (
                <Pressable
                  key={item.key}
                  className="flex-row items-center gap-4 py-3.5"
                  onPress={
                    href
                      ? () => {
                          onClose();
                          router.push(href);
                        }
                      : undefined
                  }
                >
                  <Ionicons name={item.icon} size={22} color="#0a0a0a" />
                  <Text className="flex-1 text-[15px] font-medium">
                    {item.label}
                  </Text>
                  {item.badge && (
                    <View className="rounded bg-destructive px-1.5 py-0.5">
                      <Text className="text-[10px] font-bold text-white">
                        {item.badge}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}

            <Pressable
              className="flex-row items-center gap-4 py-3.5"
              onPress={handleLogout}
              disabled={logout.isPending}
            >
              <LogOut />
              <Text className="text-[15px] font-medium text-destructive">
                Выйти
              </Text>
            </Pressable>
          </ScrollView>

          {user?.role !== "ADMIN" && (
            <View className="gap-2 border-t border-border pt-4">
              {switchRole.isError && (
                <Text className="text-center text-xs text-destructive">
                  {switchRole.error.message}
                </Text>
              )}

              <AppButton
                className={Platform.OS === "android" ? "mb-10" : ""}
                variant="outline"
                isLoading={switchRole.isPending}
                onPress={handleSwitchRole}
              >
                {roleSwitchLabel}
              </AppButton>
            </View>
          )}
        </Animated.View>

        <Animated.View className="flex-1 bg-black/30" style={backdropStyle}>
          <Pressable className="flex-1" onPress={onClose} />
        </Animated.View>
      </View>
    </Modal>
  );
}
