import { useMutation, useQueryClient } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";
import { useAuth } from "@/providers/AuthProvider";

import { DriverService } from "../api/driver.service";
import type {
  DriverApplication,
  SubmitDriverApplicationPayload,
} from "../driver.types";
import { stopLocationTracking } from "../services/locationTask";
import { DRIVER_APPLICATION_QUERY_KEY } from "../driver.queryKeys";

export function useSubmitDriverApplication() {
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuth();

  return useMutation({
    mutationFn: (payload: SubmitDriverApplicationPayload) =>
      withNormalizedError(() => DriverService.submitApplication(payload)),
    onSuccess: async (application) => {
      // The backend has already taken the driver offline.
      await stopLocationTracking();
      void queryClient.invalidateQueries({ queryKey: ["driver", "status"] });
      if (user?.driver) {
        await updateUser({
          ...user,
          driver: {
            ...user.driver,
            applicationStatus: application.status,
          },
        });
      }
      // Last: the PENDING status unmounts the form that runs this mutation.
      queryClient.setQueryData<DriverApplication>(
        DRIVER_APPLICATION_QUERY_KEY,
        application,
      );
    },
    onError: () => {
      void queryClient.invalidateQueries({
        queryKey: DRIVER_APPLICATION_QUERY_KEY,
      });
    },
  });
}
