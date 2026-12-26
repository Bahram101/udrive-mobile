import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { AppMap } from "@/components/common/AppMap";
import { Text } from "@/components/ui/text";
import { DEFAULT_MAP_CENTER } from "@/constants/map";
import { CARD_SHADOW, COLORS } from "@/constants/theme";
import { useFloatingCardBottomOffset } from "@/hooks/useFloatingCardBottomOffset";

import { useInitialMapCenter } from "../hooks/useInitialMapCenter";

type DriverIdleMapProps = {
  isOnline: boolean;
};

export function DriverIdleMap({ isOnline }: DriverIdleMapProps) {
  const bottomOffset = useFloatingCardBottomOffset();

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
