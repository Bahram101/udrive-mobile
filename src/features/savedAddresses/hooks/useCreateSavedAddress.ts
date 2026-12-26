import { useMutation, useQueryClient } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { SavedAddressesService } from "../api/savedAddresses.service";
import type { CreateSavedAddressPayload } from "../savedAddresses.types";
import { SAVED_ADDRESSES_QUERY_KEY } from "./useSavedAddresses";

export function useCreateSavedAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSavedAddressPayload) =>
      withNormalizedError(() =>
        SavedAddressesService.createSavedAddress(payload),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SAVED_ADDRESSES_QUERY_KEY,
      });
    },
  });
}
