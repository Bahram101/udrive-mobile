import { useMutation, useQueryClient } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { OrdersService } from "../api/orders.service";
import type { CreateOrderPayload } from "../orders.types";
import { CLIENT_ORDER_HISTORY_QUERY_KEY } from "./useClientOrderHistory";

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) =>
      withNormalizedError(() => OrdersService.createOrder(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CLIENT_ORDER_HISTORY_QUERY_KEY,
      });
    },
  });
}
