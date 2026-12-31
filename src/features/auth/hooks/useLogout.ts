import { useMutation } from "@tanstack/react-query";

import { DriverService } from "@/features/driver/api/driver.service";
import { useAuth } from "@/providers/AuthProvider";

import { useClearLocalSession } from "./useClearLocalSession";

export function useLogout() {
  const { user } = useAuth();
  const clearLocalSession = useClearLocalSession();

  return useMutation({
    mutationFn: async () => {
      if (user?.role === "DRIVER") {
        try {
          await DriverService.updateStatus({ isOnline: false });
        } catch (error) {
          console.warn("Failed to update driver status on logout:", error);
        }
      }
      await clearLocalSession();
    },
  });
}
