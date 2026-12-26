import { useMutation, useQueryClient } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { OrdersService } from "../api/orders.service";
import { CLIENT_ORDER_HISTORY_QUERY_KEY } from "./useClientOrderHistory";

export function useCancelClientOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) =>
      withNormalizedError(() => OrdersService.cancelClientOrder(orderId)),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLIENT_ORDER_HISTORY_QUERY_KEY,
      });
    },
  });
}
