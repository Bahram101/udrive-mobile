import { useMutation } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";
import { useAuth } from "@/providers/AuthProvider";

import { ClientService } from "../api/client.service";
import type { UpdateClientProfilePayload } from "../client.types";

export function useUpdateClientProfile() {
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: (payload: UpdateClientProfilePayload) =>
      withNormalizedError(() => ClientService.updateProfile(payload)),
    onSuccess: async ({ user }) => {
      await updateUser(user);
    },
  });
}
