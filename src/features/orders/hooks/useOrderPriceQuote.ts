import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";

import type { MapCoordinates } from "@/components/common/AppMap";
import { withNormalizedError } from "@/lib/api/withNormalizedError";

import { OrdersService } from "../api/orders.service";

export function useOrderPriceQuote(
  from: MapCoordinates | null,
  to: MapCoordinates | null,
) {
  return useQuery({
    queryKey: [
      "client",
      "order-price",
      from?.latitude ?? null,
      from?.longitude ?? null,
      to?.latitude ?? null,
      to?.longitude ?? null,
    ],
    placeholderData: keepPreviousData,
    queryFn: from
      ? () =>
          withNormalizedError(() =>
            OrdersService.getPriceQuote({
              fromLat: from.latitude,
              fromLng: from.longitude,
              ...(to ? { toLat: to.latitude, toLng: to.longitude } : {}),
            }),
          )
      : skipToken,
  });
}
