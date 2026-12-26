import { useMutation, useQueryClient } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { SavedAddressesService } from "../api/savedAddresses.service";
import { SAVED_ADDRESSES_QUERY_KEY } from "./useSavedAddresses";

export function useDeleteSavedAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      withNormalizedError(() => SavedAddressesService.deleteSavedAddress(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: SAVED_ADDRESSES_QUERY_KEY,
      });
    },
  });
}
