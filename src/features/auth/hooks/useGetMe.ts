import { useMutation } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";
import { useAuth } from "@/providers/AuthProvider";

export function useGetMe() {
  const { refreshUser } = useAuth();

  return useMutation({
    mutationFn: () => withNormalizedError(() => refreshUser()),
  });
}
