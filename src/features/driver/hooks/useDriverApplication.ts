import { useEffect } from "react";

import { useQuery } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";
import { useAuth } from "@/providers/AuthProvider";

import { DriverService } from "../api/driver.service";
import { DRIVER_APPLICATION_QUERY_KEY } from "../driver.queryKeys";

const PENDING_POLL_INTERVAL_MS = 15_000;

export function useDriverApplication(enabled: boolean = true) {
  const { user, updateUser } = useAuth();

  const query = useQuery({
    queryKey: DRIVER_APPLICATION_QUERY_KEY,
    queryFn: () => withNormalizedError(() => DriverService.getApplication()),
    enabled,
    refetchInterval: (q) =>
      q.state.data?.status === "PENDING" ? PENDING_POLL_INTERVAL_MS : false,
  });

  useEffect(() => {
    if (!user?.driver || !query.data) return;
    if (user.driver.applicationStatus === query.data.status) return;

    void updateUser({
      ...user,
      driver: {
        ...user.driver,
        applicationStatus: query.data.status,
      },
    });
  }, [user, query.data, updateUser]);

  return query;
}
