import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { loadNotifications } from "@/features/notifications/lib/safeNotifications";

export type LocationPermissionScope = "foreground" | "background";

export type PermissionStatuses = {
  locationGranted: boolean;
  notificationsGranted: boolean;
  isLoading: boolean;
  refresh: () => Promise<void>;
};

async function isNotificationsGranted(): Promise<boolean> {
  const Notifications = await loadNotifications();
  if (!Notifications) return true;

  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

async function isLocationGranted(
  scope: LocationPermissionScope,
): Promise<boolean> {
  const permission =
    scope === "background"
      ? await Location.getBackgroundPermissionsAsync()
      : await Location.getForegroundPermissionsAsync();

  return permission.status === Location.PermissionStatus.GRANTED;
}

export function usePermissionStatuses(
  locationScope: LocationPermissionScope,
): PermissionStatuses {
  const [locationGranted, setLocationGranted] = useState(false);
  const [notificationsGranted, setNotificationsGranted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const requestIdRef = useRef(0);

  // Стабильная ссылка нужна для useFocusEffect и подписки AppState,
  // чтобы не перезапускать проверку разрешений при каждом рендере.
  const refresh = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);

    try {
      const [locGranted, notifGranted] = await Promise.all([
        isLocationGranted(locationScope),
        isNotificationsGranted(),
      ]);

      if (requestId !== requestIdRef.current) return;

      setLocationGranted(locGranted);
      setNotificationsGranted(notifGranted);
    } catch {
      if (requestId !== requestIdRef.current) return;
      setLocationGranted(false);
      setNotificationsGranted(false);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [locationScope]);

  // useFocusEffect в expo-router перезапускается при смене ссылки callback,
  // поэтому useCallback обязателен даже при включённом React Compiler.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void refresh();
      }
    });

    return () => subscription.remove();
  }, [refresh]);

  return {
    locationGranted,
    notificationsGranted,
    isLoading,
    refresh,
  };
}
