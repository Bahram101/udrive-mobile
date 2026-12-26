import {
  Callout,
  Camera,
  type CameraRef,
  type LngLat,
  type LngLatBounds,
  Map,
  type PressEvent,
  type PressEventWithFeatures,
  UserLocation,
  ViewAnnotation,
} from "@maplibre/maplibre-react-native";
import { type ReactNode, type Ref, useMemo } from "react";
import { type NativeSyntheticEvent, StyleSheet, Text, View } from "react-native";

import {
  CAMERA_ANIMATION_DURATION_MS,
  MAP_STYLE_URL,
  USER_LOCATION_ZOOM,
} from "@/constants/map";

export type MapCoordinates = {
  latitude: number;
  longitude: number;
};

export function toLngLat(coordinate: MapCoordinates): LngLat {
  return [coordinate.longitude, coordinate.latitude];
}

export function easeCameraTo(camera: CameraRef, coordinate: MapCoordinates) {
  try {
    camera.easeTo({
      center: toLngLat(coordinate),
      zoom: USER_LOCATION_ZOOM,
      duration: CAMERA_ANIMATION_DURATION_MS,
    });
  } catch {
    // Camera.js#setStop throws synchronously if findNodeHandle(nativeRef.current)
    // is null during concurrent mount/unmount before the native handle attaches.
  }
}

export function fromLngLat([longitude, latitude]: LngLat): MapCoordinates {
  return { latitude, longitude };
}

export function toLngLatBounds(
  first: MapCoordinates,
  second: MapCoordinates,
): LngLatBounds {
  return [
    Math.min(first.longitude, second.longitude),
    Math.min(first.latitude, second.latitude),
    Math.max(first.longitude, second.longitude),
    Math.max(first.latitude, second.latitude),
  ];
}

type AppMapProps = {
  initialCoordinate: MapCoordinates;
  initialZoom?: number;
  showsUserLocation?: boolean;
  cameraRef?: Ref<CameraRef>;
  onPress?: (coordinate: MapCoordinates) => void;
  onMapReady?: () => void;
  children?: ReactNode;
};

export function AppMap({
  initialCoordinate,
  initialZoom = 14,
  showsUserLocation = true,
  cameraRef,
  onPress,
  onMapReady,
  children,
}: AppMapProps) {
  const initialViewState = useMemo(
    () => ({
      center: toLngLat(initialCoordinate),
      zoom: initialZoom,
    }),
    [initialCoordinate, initialZoom],
  );

  function handlePress(
    event:
      | NativeSyntheticEvent<PressEvent>
      | NativeSyntheticEvent<PressEventWithFeatures>,
  ) {
    onPress?.(fromLngLat(event.nativeEvent.lngLat));
  }

  return (
    <Map
      style={StyleSheet.absoluteFill}
      mapStyle={MAP_STYLE_URL}
      attribution
      onPress={onPress ? handlePress : undefined}
      onDidFinishLoadingMap={onMapReady}
    >
      <Camera ref={cameraRef} initialViewState={initialViewState} />
      {showsUserLocation && <UserLocation />}
      {children}
    </Map>
  );
}

type AppMapMarkerProps = {
  id?: string;
  coordinate: MapCoordinates;
  color: string;
  label?: string;
  title?: string;
  description?: string;
  draggable?: boolean;
  onDragEnd?: (coordinate: MapCoordinates) => void;
};

export function AppMapMarker({
  id,
  coordinate,
  color,
  label,
  title,
  description,
  draggable = false,
  onDragEnd,
}: AppMapMarkerProps) {
  const pin = (
    <View key="pin" style={styles.pinContainer}>
      <View style={[styles.pinHead, { backgroundColor: color }]}>
        {label ? (
          <Text style={styles.pinLabel}>{label}</Text>
        ) : (
          <View style={styles.pinDot} />
        )}
      </View>
      <View style={[styles.pinTail, { borderTopColor: color }]} />
    </View>
  );

  const lngLat = toLngLat(coordinate);
  const calloutTitle = description && title ? `${title}\n${description}` : title;

  function handleDragEnd(
    event: NativeSyntheticEvent<{ lngLat: LngLat }>,
  ) {
    onDragEnd?.(fromLngLat(event.nativeEvent.lngLat));
  }

  return (
    <ViewAnnotation
      id={id}
      lngLat={lngLat}
      anchor="bottom"
      draggable={draggable}
      onDragEnd={onDragEnd ? handleDragEnd : undefined}
    >
      {calloutTitle
        ? [pin, <Callout key="callout" title={calloutTitle} />]
        : pin}
    </ViewAnnotation>
  );
}

const styles = StyleSheet.create({
  pinContainer: {
    alignItems: "center",
  },
  pinHead: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  pinDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff",
  },
  pinLabel: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 13,
    textAlign: "center",
    includeFontPadding: false,
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: -2,
  },
});
