import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { useAuth } from "@/providers/AuthProvider";

/**
 * Signs out locally and wipes the React Query cache without notifying the
 * backend (used by both logout and account deletion).
 */
export function useClearLocalSession() {
  const { signOut } = useAuth();
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await signOut();
    queryClient.clear();
  }, [signOut, queryClient]);
}
