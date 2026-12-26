import type { CameraRef } from "@maplibre/maplibre-react-native";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";

import {
  AppMap,
  AppMapMarker,
  easeCameraTo,
  type MapCoordinates,
  toLngLatBounds,
} from "@/components/common/AppMap";
import { CAMERA_ANIMATION_DURATION_MS } from "@/constants/map";
import { COLORS } from "@/constants/theme";

import type { Order } from "../orders.types";

type OrderMapProps = {
  order: Order;
  role: "driver" | "client";
};

export function OrderMap({ order, role }: OrderMapProps) {
  const cameraRef = useRef<CameraRef>(null);
  const hasFitted = useRef(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [ownLivePosition, setOwnLivePosition] = useState<MapCoordinates | null>(
    null,
  );

  useEffect(() => {
    if (role !== "driver") return;

    let canceled = false;
    let subscription: Location.LocationSubscription | null = null;

    async function watchOwnPosition() {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== Location.PermissionStatus.GRANTED || canceled) return;

      try {
        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 4000,
            distanceInterval: 20,
          },
          (position) => {
            const { latitude, longitude } = position.coords;
            setOwnLivePosition({ latitude, longitude });
          },
        );
        
        if (canceled) {
          sub.remove();
        } else {
          subscription = sub;
        }
      } catch (err) {
        console.warn("Failed to watch own position:", err);
      }
    }

    watchOwnPosition();

    return () => {
      canceled = true;
      subscription?.remove();
    };
  }, [role]);

  const clientPosition = useMemo<MapCoordinates | null>(
    () =>
      order.fromLat != null && order.fromLng != null
        ? { latitude: order.fromLat, longitude: order.fromLng }
        : null,
    [order.fromLat, order.fromLng],
  );

  const driverPosition = useMemo<MapCoordinates | null>(() => {
    if (role === "driver") return ownLivePosition;
    return order.driver?.lat != null && order.driver?.lng != null
      ? { latitude: order.driver.lat, longitude: order.driver.lng }
      : null;
  }, [role, ownLivePosition, order.driver]);

  useEffect(() => {
    if (
      !isMapReady ||
      hasFitted.current ||
      !cameraRef.current ||
      !driverPosition ||
      !clientPosition
    ) {
      return;
    }

    hasFitted.current = true;
    const isSamePoint =
      driverPosition.latitude === clientPosition.latitude &&
      driverPosition.longitude === clientPosition.longitude;

    if (isSamePoint) {
      easeCameraTo(cameraRef.current, clientPosition);
      return;
    }

    cameraRef.current.fitBounds(toLngLatBounds(driverPosition, clientPosition), {
      padding: { top: 60, right: 60, bottom: 60, left: 60 },
      duration: CAMERA_ANIMATION_DURATION_MS,
      easing: "ease",
    });
  }, [isMapReady, driverPosition, clientPosition]);

  if (!clientPosition || !order.driverId) return null;

  return (
    <View className="flex-1">
      <AppMap
        initialCoordinate={clientPosition}
        cameraRef={cameraRef}
        onMapReady={() => setIsMapReady(true)}
      >
        {role === "driver" ? (
          <AppMapMarker
            id="client"
            coordinate={clientPosition}
            title="Клиент"
            description={order.fromAddress}
            color={COLORS.brand[800]}
          />
        ) : (
          driverPosition && (
            <AppMapMarker
              id="driver"
              coordinate={driverPosition}
              title="Водитель"
              color="#0ea5e9"
            />
          )
        )}
      </AppMap>
    </View>
  );
}
