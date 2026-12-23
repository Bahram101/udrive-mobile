import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";
import { useContext } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppMap } from "@/components/common/AppMap";
import { Text } from "@/components/ui/text";
import { DEFAULT_MAP_CENTER } from "@/constants/map";
import { COLORS } from "@/constants/theme";

import { useInitialMapCenter } from "../hooks/useInitialMapCenter";

const CARD_SHADOW = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.12,
  shadowRadius: 8,
  elevation: 6,
};

type DriverIdleMapProps = {
  isOnline: boolean;
};

export function DriverIdleMap({ isOnline }: DriverIdleMapProps) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const bottomOffset = (tabBarHeight ? 0 : insets.bottom) + 16;

  const { cameraRef, hasLocationPermission, handleMapReady } =
    useInitialMapCenter(isOnline);

  return (
    <View className="flex-1">
      <AppMap
        initialCoordinate={DEFAULT_MAP_CENTER}
        showsUserLocation={hasLocationPermission}
        cameraRef={cameraRef}
        onMapReady={handleMapReady}
      />

      <View
        pointerEvents="box-none"
        className="absolute inset-x-4"
        style={{ bottom: bottomOffset }}
      >
        <View
          style={CARD_SHADOW}
          className="flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5"
        >
          <Ionicons
            name="time-outline"
            size={24}
            color={isOnline ? COLORS.brand[700] : "#737373"}
          />
          <Text className="flex-1 text-sm font-medium text-foreground">
            {!isOnline
              ? "Включите линию, чтобы получать заказ"
              : "Ожидаем заказ…"}
          </Text>
        </View>
      </View>
    </View>
  );
}
