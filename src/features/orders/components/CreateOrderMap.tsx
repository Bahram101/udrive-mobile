import { Ionicons } from "@expo/vector-icons";
import type { CameraRef } from "@maplibre/maplibre-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  View,
} from "react-native";

import AppButton from "@/components/common/AppButton";
import AppInput from "@/components/common/AppInput";
import {
  AppMap,
  AppMapMarker,
  easeCameraTo,
  type MapCoordinates,
} from "@/components/common/AppMap";
import { MapLocateButton } from "@/components/common/MapLocateButton";
import { Text } from "@/components/ui/text";
import { DEFAULT_MAP_CENTER } from "@/constants/map";
import { CARD_SHADOW, COLORS } from "@/constants/theme";
import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import { useFloatingCardBottomOffset } from "@/hooks/useFloatingCardBottomOffset";

import { useCreateOrder } from "../hooks/useCreateOrder";
import { useOrderPriceQuote } from "../hooks/useOrderPriceQuote";
import type { Order } from "../orders.types";

type CreateOrderMapProps = {
  onSuccess?: (order: Order) => void;
};

export function CreateOrderMap({ onSuccess }: CreateOrderMapProps) {
  const bottomOffset = useFloatingCardBottomOffset();

  const cameraRef = useRef<CameraRef>(null);
  // Next GPS coordinate becomes pickup A (initial load or locate button press).
  const followGpsRef = useRef(true);

  const [isMapReady, setIsMapReady] = useState(false);
  const [pickupCoordinate, setPickupCoordinate] =
    useState<MapCoordinates | null>(null);
  const [destinationCoordinate, setDestinationCoordinate] =
    useState<MapCoordinates | null>(null);
  const [cameraTarget, setCameraTarget] = useState<MapCoordinates | null>(
    null,
  );
  const [fromAddress, setFromAddress] = useState("");
  const [toAddress, setToAddress] = useState("");

  const location = useCurrentLocation();
  const createOrder = useCreateOrder();
  const priceQuote = useOrderPriceQuote(pickupCoordinate, destinationCoordinate);

  useEffect(() => {
    if (!location.coordinate || !followGpsRef.current) return;
    followGpsRef.current = false;
    setPickupCoordinate(location.coordinate);
    setCameraTarget(location.coordinate);
  }, [location.coordinate]);

  useEffect(() => {
    if (!isMapReady || !cameraRef.current || !cameraTarget) return;
    easeCameraTo(cameraRef.current, cameraTarget);
    setCameraTarget(null);
  }, [isMapReady, cameraTarget]);

  function handleMapReady() {
    setIsMapReady(true);
  }

  function handleMapPress(coordinate: MapCoordinates) {
    Keyboard.dismiss();
    if (pickupCoordinate) {
      setDestinationCoordinate(coordinate);
      return;
    }
    followGpsRef.current = false;
    setPickupCoordinate(coordinate);
  }

  function handlePickupDragEnd(coordinate: MapCoordinates) {
    followGpsRef.current = false;
    setPickupCoordinate(coordinate);
  }

  function handleLocatePress() {
    followGpsRef.current = true;
    location.refetch();
  }

  const isValid =
    pickupCoordinate !== null && fromAddress.trim().length > 0;

  const priceText = priceQuote.isError
    ? "Не удалось рассчитать"
    : priceQuote.isPending || priceQuote.data == null
      ? "…"
      : `${priceQuote.data.toLocaleString("ru-RU")} ₸`;

  function handleSubmit() {
    if (!pickupCoordinate) return;
    const trimmedFrom = fromAddress.trim();
    if (!trimmedFrom) return;
    const trimmedTo = toAddress.trim();

    createOrder.mutate(
      {
        fromAddress: trimmedFrom,
        fromLat: pickupCoordinate.latitude,
        fromLng: pickupCoordinate.longitude,
        ...(trimmedTo ? { toAddress: trimmedTo } : {}),
        ...(destinationCoordinate
          ? {
              toLat: destinationCoordinate.latitude,
              toLng: destinationCoordinate.longitude,
            }
          : {}),
      },
      {
        onSuccess: (order) => {
          setFromAddress("");
          setToAddress("");
          setDestinationCoordinate(null);
          onSuccess?.(order);
        },
      },
    );
  }

  return (
    <View className="flex-1">
      <AppMap
        initialCoordinate={DEFAULT_MAP_CENTER}
        showsUserLocation={location.hasPermission}
        cameraRef={cameraRef}
        onPress={handleMapPress}
        onMapReady={handleMapReady}
      >
        {pickupCoordinate && (
          <AppMapMarker
            id="pickup"
            coordinate={pickupCoordinate}
            color={COLORS.brand[700]}
            label="А"
            draggable
            onDragEnd={handlePickupDragEnd}
          />
        )}

        {destinationCoordinate && (
          <AppMapMarker
            id="destination"
            coordinate={destinationCoordinate}
            color={COLORS.map.destination}
            label="Б"
            draggable
            onDragEnd={setDestinationCoordinate}
          />
        )}
      </AppMap>

      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        className="flex-1 justify-end"
      >
        <View
          pointerEvents="box-none"
          className="gap-3 px-4"
          style={{ paddingBottom: bottomOffset }}
        >
          <View pointerEvents="box-none" className="items-end">
            <MapLocateButton
              onPress={handleLocatePress}
              isLoading={location.isLoading}
            />
          </View>

          <View
            style={CARD_SHADOW}
            className="gap-3 rounded-2xl border border-border bg-card p-4"
          >
            {location.error && !pickupCoordinate && (
              <Text className="text-xs text-muted-foreground">
                {location.error} Точку подачи можно отметить на карте.
              </Text>
            )}

            <AppInput
              placeholder="Откуда: улица, дом"
              value={fromAddress}
              onChangeText={setFromAddress}
              editable={!createOrder.isPending}
            />

            <AppInput
              placeholder="Куда (необязательно)"
              value={toAddress}
              onChangeText={setToAddress}
              editable={!createOrder.isPending}
            />

            {destinationCoordinate ? (
              <Pressable
                onPress={() => setDestinationCoordinate(null)}
                disabled={createOrder.isPending}
                hitSlop={6}
                className="flex-row items-center gap-1.5 self-start"
              >
                <Ionicons
                  name="close-circle-outline"
                  size={16}
                  color={COLORS.brand[700]}
                />
                <Text className="text-xs font-medium text-brand-700">
                  Убрать точку Б
                </Text>
              </Pressable>
            ) : (
              <Text className="text-xs text-muted-foreground">
                Точку Б можно отметить на карте
              </Text>
            )}

            {pickupCoordinate && (
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-muted-foreground">Стоимость</Text>
                <Text
                  className={
                    priceQuote.isError
                      ? "text-sm font-medium text-destructive"
                      : "text-base font-bold text-foreground"
                  }
                >
                  {priceText}
                </Text>
              </View>
            )}

            {createOrder.isError && (
              <Text className="text-sm text-destructive">
                {createOrder.error.message}
              </Text>
            )}

            <AppButton
              onPress={handleSubmit}
              isDisabled={!isValid || createOrder.isPending}
              isLoading={createOrder.isPending}
            >
              Заказать
            </AppButton>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
