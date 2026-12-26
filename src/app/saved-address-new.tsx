import { Ionicons } from "@expo/vector-icons";
import type { CameraRef } from "@maplibre/maplibre-react-native";
import cn from "clsx";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppButton from "@/components/common/AppButton";
import AppInput from "@/components/common/AppInput";
import {
  easeCameraTo,
  type MapCoordinates,
} from "@/components/common/AppMap";
import { MapLocateButton } from "@/components/common/MapLocateButton";
import { PinPickerMap } from "@/components/common/PinPickerMap";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { DEFAULT_MAP_CENTER } from "@/constants/map";
import { CARD_SHADOW, COLORS } from "@/constants/theme";
import { AddressSearchBar } from "@/features/savedAddresses/components/AddressSearchBar";
import { useCreateSavedAddress } from "@/features/savedAddresses/hooks/useCreateSavedAddress";
import {
  getSavedAddressIcon,
  SAVED_ADDRESS_QUICK_TITLES,
  SAVED_ADDRESS_TEXT_MAX_LENGTH,
  SAVED_ADDRESS_TITLE_MAX_LENGTH,
} from "@/features/savedAddresses/savedAddresses.constants";
import type { AddressSearchItem } from "@/features/savedAddresses/savedAddresses.types";
import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import { useFloatingCardBottomOffset } from "@/hooks/useFloatingCardBottomOffset";

export default function NewSavedAddressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomOffset = useFloatingCardBottomOffset();

  const cameraRef = useRef<CameraRef>(null);
  // Next GPS fix centers the map and moves the pin (initial load or locate press).
  const followGpsRef = useRef(true);

  const [isMapReady, setIsMapReady] = useState(false);
  const [pinCoordinate, setPinCoordinate] = useState<MapCoordinates | null>(
    null,
  );
  const [cameraTarget, setCameraTarget] = useState<MapCoordinates | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");

  const location = useCurrentLocation();
  const createSavedAddress = useCreateSavedAddress();

  useEffect(() => {
    if (!location.coordinate || !followGpsRef.current) return;
    followGpsRef.current = false;
    setPinCoordinate(location.coordinate);
    setCameraTarget(location.coordinate);
  }, [location.coordinate]);

  useEffect(() => {
    if (!isMapReady || !cameraRef.current || !cameraTarget) return;
    easeCameraTo(cameraRef.current, cameraTarget);
    setCameraTarget(null);
  }, [isMapReady, cameraTarget]);

  function handlePinChange(coordinate: MapCoordinates) {
    Keyboard.dismiss();
    setIsResultsOpen(false);
    setIsSearchFocused(false);
    followGpsRef.current = false;
    setPinCoordinate(coordinate);
  }

  function handleLocatePress() {
    Keyboard.dismiss();
    setIsResultsOpen(false);
    setIsSearchFocused(false);
    followGpsRef.current = true;
    location.refetch();
  }

  function handleSearchChange(value: string) {
    setSearchQuery(value);
    setIsResultsOpen(value.trim().length > 0);
  }

  function handleSelectSearchResult(item: AddressSearchItem) {
    Keyboard.dismiss();
    setIsResultsOpen(false);
    setIsSearchFocused(false);
    followGpsRef.current = false;

    const coordinate: MapCoordinates = {
      latitude: item.lat,
      longitude: item.lng,
    };
    const formattedAddress = `${item.street}, ${item.houseNumber}`;

    setPinCoordinate(coordinate);
    setCameraTarget(coordinate);
    setAddress(formattedAddress);
    setSearchQuery(formattedAddress);
  }

  const trimmedTitle = title.trim();
  const trimmedAddress = address.trim();
  const isValid =
    pinCoordinate !== null &&
    trimmedTitle.length > 0 &&
    trimmedAddress.length > 0;

  function handleSave() {
    if (!pinCoordinate || !trimmedTitle || !trimmedAddress) return;

    createSavedAddress.mutate(
      {
        title: trimmedTitle,
        address: trimmedAddress,
        lat: pinCoordinate.latitude,
        lng: pinCoordinate.longitude,
      },
      {
        onSuccess: () => {
          router.back();
        },
      },
    );
  }

  return (
    <View className="flex-1 bg-background">
      <PinPickerMap
        initialCoordinate={DEFAULT_MAP_CENTER}
        showsUserLocation={location.hasPermission}
        cameraRef={cameraRef}
        onMapReady={() => setIsMapReady(true)}
        coordinate={pinCoordinate}
        onCoordinateChange={handlePinChange}
        markerId="saved-address"
        markerColor={COLORS.brand[700]}
      />

      <AddressSearchBar
        topPadding={insets.top + 8}
        header={
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Назад"
              className="h-10 w-10 items-center justify-center rounded-full bg-muted"
            >
              <Ionicons name="arrow-back" size={24} color="#0a0a0a" />
            </Pressable>

            <Heading size="xl">Новый адрес</Heading>
          </View>
        }
        query={searchQuery}
        isOpen={isResultsOpen}
        isEditable={!createSavedAddress.isPending}
        onChangeQuery={handleSearchChange}
        onFocus={() => {
          setIsSearchFocused(true);
          if (searchQuery.trim().length > 0) setIsResultsOpen(true);
        }}
        onBlur={() => setIsSearchFocused(false)}
        onSelectItem={handleSelectSearchResult}
      />

      {!isSearchFocused && (
        <KeyboardAvoidingView
          behavior="padding"
          pointerEvents="box-none"
          className="z-10 flex-1 justify-end"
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
              <View className="flex-row gap-2">
                {SAVED_ADDRESS_QUICK_TITLES.map((chip) => {
                  const isSelected = trimmedTitle === chip;
                  return (
                    <Pressable
                      key={chip}
                      onPress={() => setTitle(chip)}
                      disabled={createSavedAddress.isPending}
                      className={cn(
                        "flex-row items-center gap-1.5 rounded-full border px-3.5 py-1.5",
                        isSelected
                          ? "border-brand-500 bg-brand-100"
                          : "border-border bg-muted",
                      )}
                    >
                      <Ionicons
                        name={getSavedAddressIcon(chip)}
                        size={16}
                        color={isSelected ? COLORS.brand[800] : "#525252"}
                      />
                      <Text
                        className={cn(
                          "text-sm font-medium",
                          isSelected ? "text-brand-900" : "text-foreground",
                        )}
                      >
                        {chip}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <AppInput
                placeholder="Название"
                maxLength={SAVED_ADDRESS_TITLE_MAX_LENGTH}
                value={title}
                onChangeText={setTitle}
                editable={!createSavedAddress.isPending}
              />

              <AppInput
                placeholder="Адрес"
                maxLength={SAVED_ADDRESS_TEXT_MAX_LENGTH}
                value={address}
                onChangeText={setAddress}
                editable={!createSavedAddress.isPending}
              />

              {location.error && !pinCoordinate ? (
                <Text className="text-xs text-muted-foreground">
                  {location.error} Точку можно отметить на карте.
                </Text>
              ) : !pinCoordinate ? (
                <Text className="text-xs text-muted-foreground">
                  Нажмите на карту или перетащите метку, чтобы указать точку
                </Text>
              ) : null}

              {createSavedAddress.isError && (
                <Text className="text-sm text-destructive">
                  {createSavedAddress.error.message}
                </Text>
              )}

              <AppButton
                onPress={handleSave}
                isDisabled={!isValid || createSavedAddress.isPending}
                isLoading={createSavedAddress.isPending}
              >
                Сохранить
              </AppButton>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}
