import { useInfiniteQuery } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { OrdersService } from "../api/orders.service";

export const CLIENT_ORDER_HISTORY_QUERY_KEY = [
  "client",
  "order-history",
] as const;

export function useClientOrderHistory() {
  return useInfiniteQuery({
    queryKey: CLIENT_ORDER_HISTORY_QUERY_KEY,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      withNormalizedError(() =>
        OrdersService.getClientOrderHistory(pageParam),
      ),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
