import { useMutation } from "@tanstack/react-query";

import { useClearLocalSession } from "@/features/auth/hooks/useClearLocalSession";
import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { ClientService } from "../api/client.service";

export function useDeleteClientProfile() {
  const clearLocalSession = useClearLocalSession();

  return useMutation({
    mutationFn: async () => {
      await withNormalizedError(() => ClientService.deleteProfile());
      await clearLocalSession();
    },
  });
}
