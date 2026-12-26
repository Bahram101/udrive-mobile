import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";

import type { MapCoordinates } from "@/components/common/AppMap";

export function useCurrentLocation() {
  const [coordinate, setCoordinate] = useState<MapCoordinates | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let canceled = false;

    async function loadCurrentLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (canceled) return;

        if (status !== Location.PermissionStatus.GRANTED) {
          setHasPermission(false);
          setError(
            "Разрешите доступ к геолокации, чтобы выбрать точку на карте",
          );
          setIsLoading(false);
          return;
        }

        setHasPermission(true);

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (canceled) return;

        setCoordinate({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsLoading(false);
      } catch {
        if (!canceled) {
          setError(
            "Не удалось определить местоположение. Проверьте GPS и попробуйте снова.",
          );
          setIsLoading(false);
        }
      }
    }

    void loadCurrentLocation();

    return () => {
      canceled = true;
    };
  }, [reloadKey]);

  return {
    coordinate,
    hasPermission,
    isLoading,
    error,
    refetch,
  };
}
