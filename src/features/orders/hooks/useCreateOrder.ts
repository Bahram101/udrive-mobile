import { useMutation } from "@tanstack/react-query";

import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { OrdersService } from "../api/orders.service";
import type { CreateOrderPayload } from "../orders.types";

export function useCreateOrder() {
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) =>
      withNormalizedError(() => OrdersService.createOrder(payload)),
  });
}
