import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";

import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { SavedAddressesService } from "../api/savedAddresses.service";
import {
  ADDRESS_SEARCH_DEBOUNCE_MS,
  ADDRESS_SEARCH_MIN_CHARS,
} from "../savedAddresses.constants";

export function useAddressSearch(query: string) {
  const debouncedQuery = useDebouncedValue(
    query.trim(),
    ADDRESS_SEARCH_DEBOUNCE_MS,
  );
  const isQueryReady = debouncedQuery.length >= ADDRESS_SEARCH_MIN_CHARS;

  return useQuery({
    queryKey: ["addresses", "search", debouncedQuery],
    placeholderData: isQueryReady ? keepPreviousData : undefined,
    queryFn: isQueryReady
      ? () =>
          withNormalizedError(() =>
            SavedAddressesService.searchAddresses(debouncedQuery),
          )
      : skipToken,
  });
}
