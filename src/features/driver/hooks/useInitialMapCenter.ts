import type { CameraRef } from "@maplibre/maplibre-react-native";
import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { type MapCoordinates, toLngLat } from "@/components/common/AppMap";

const USER_LOCATION_ZOOM = 15;
const CAMERA_ANIMATION_DURATION_MS = 500;

export function useInitialMapCenter(isOnline: boolean) {
  const cameraRef = useRef<CameraRef>(null);
  const hasCenteredRef = useRef(false);
  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const prevIsOnlineRef = useRef(isOnline);

  const [isMapReady, setIsMapReady] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [coordinate, setCoordinate] = useState<MapCoordinates | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const syncLocation = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const isStale = () =>
      !isMountedRef.current || requestId !== requestIdRef.current;

    let granted = false;
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (isStale()) return;
      granted = status === Location.PermissionStatus.GRANTED;
    } catch {
      if (isStale()) return;
      setHasLocationPermission(false);
      return;
    }

    setHasLocationPermission(granted);

    if (!granted || hasCenteredRef.current) {
      return;
    }

    let nextCoordinate: MapCoordinates | null = null;
    try {
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (isStale()) return;
      if (lastKnown) {
        nextCoordinate = {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        };
        setCoordinate(nextCoordinate);
      }
    } catch {
      // Ignore last-known lookup errors and fall back to current position.
    }

    if (nextCoordinate || isStale() || hasCenteredRef.current) {
      return;
    }

    try {
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      if (isStale()) return;
      setCoordinate({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
    } catch {
      // Location errors must not break the screen; map stays on default center.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void syncLocation();
    }, [syncLocation]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void syncLocation();
      }
    });

    return () => subscription.remove();
  }, [syncLocation]);

  useEffect(() => {
    const wentOnline = isOnline && !prevIsOnlineRef.current;
    prevIsOnlineRef.current = isOnline;

    if (wentOnline) {
      void syncLocation();
    }
  }, [isOnline, syncLocation]);

  useEffect(() => {
    if (
      !isMapReady ||
      hasCenteredRef.current ||
      !cameraRef.current ||
      !coordinate
    ) {
      return;
    }

    hasCenteredRef.current = true;
    try {
      cameraRef.current.easeTo({
        center: toLngLat(coordinate),
        zoom: USER_LOCATION_ZOOM,
        duration: CAMERA_ANIMATION_DURATION_MS,
      });
    } catch {
      // Camera native handle may not be attached if unmounting concurrently.
    }
  }, [isMapReady, coordinate]);

  const handleMapReady = useCallback(() => {
    setIsMapReady(true);
  }, []);

  return {
    cameraRef,
    hasLocationPermission,
    handleMapReady,
  };
}
