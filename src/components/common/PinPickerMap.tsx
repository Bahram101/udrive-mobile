import type { CameraRef } from "@maplibre/maplibre-react-native";
import type { Ref } from "react";

import {
  AppMap,
  AppMapMarker,
  type MapCoordinates,
} from "@/components/common/AppMap";
import { DEFAULT_MAP_CENTER } from "@/constants/map";
import { COLORS } from "@/constants/theme";

type PinPickerMapProps = {
  coordinate: MapCoordinates | null;
  onCoordinateChange: (coordinate: MapCoordinates) => void;
  initialCoordinate?: MapCoordinates;
  showsUserLocation?: boolean;
  cameraRef?: Ref<CameraRef>;
  onMapReady?: () => void;
  markerId?: string;
  markerColor?: string;
};

/** Map with a single draggable pin whose position updates on map tap or pin drag. */
export function PinPickerMap({
  coordinate,
  onCoordinateChange,
  initialCoordinate = DEFAULT_MAP_CENTER,
  showsUserLocation = true,
  cameraRef,
  onMapReady,
  markerId = "pin",
  markerColor = COLORS.brand[700],
}: PinPickerMapProps) {
  return (
    <AppMap
      initialCoordinate={initialCoordinate}
      showsUserLocation={showsUserLocation}
      cameraRef={cameraRef}
      onPress={onCoordinateChange}
      onMapReady={onMapReady}
    >
      {coordinate && (
        <AppMapMarker
          id={markerId}
          coordinate={coordinate}
          color={markerColor}
          draggable
          onDragEnd={onCoordinateChange}
        />
      )}
    </AppMap>
  );
}
