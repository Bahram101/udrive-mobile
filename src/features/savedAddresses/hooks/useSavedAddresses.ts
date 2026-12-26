import { useQuery } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { SavedAddressesService } from "../api/savedAddresses.service";

export const SAVED_ADDRESSES_QUERY_KEY = [
  "client",
  "saved-addresses",
] as const;

export function useSavedAddresses() {
  return useQuery({
    queryKey: SAVED_ADDRESSES_QUERY_KEY,
    queryFn: () =>
      withNormalizedError(() => SavedAddressesService.getSavedAddresses()),
  });
}
