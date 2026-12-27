import { Linking } from "react-native";

import { usePermissionStatuses } from "@/hooks/usePermissionStatuses";

type ChecklistItem = {
  id: string;
  label: string;
  blocked: boolean;
  /** "blocking" — can't go online without it. "degraded" — can go online, just unreliable. */
  severity: "blocking" | "degraded";
  fix: () => Promise<void>;
};

type DriverAccessChecklist = {
  items: ChecklistItem[];
  hasBlockers: boolean;
  hasHardBlockers: boolean;
  isLoading: boolean;
  refresh: () => void;
};

// Reaching this checklist means the permission was already asked for and
// denied at least once, so there's nothing left to (re-)request — go
// straight to Settings instead of re-attempting a native prompt that's
// likely already exhausted.
async function openSettings(): Promise<void> {
  await Linking.openSettings();
}

export function useDriverAccessChecklist(): DriverAccessChecklist {
  const { locationGranted, notificationsGranted, isLoading, refresh } =
    usePermissionStatuses("background");

  const items: ChecklistItem[] = [
    {
      id: "bg-location",
      label: "Дайте доступ к геолокации в фоновом режиме",
      blocked: !locationGranted,
      severity: "blocking",
      fix: openSettings,
    },
    {
      id: "notifications",
      label: "Разрешите уведомления о заказах",
      blocked: !notificationsGranted,
      severity: "degraded",
      fix: openSettings,
    },
  ];

  return {
    items,
    hasBlockers: items.some((i) => i.blocked),
    hasHardBlockers: items.some(
      (i) => i.blocked && i.severity === "blocking",
    ),
    isLoading,
    refresh,
  };
}
