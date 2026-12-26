import { apiClient } from "@/lib/api/client";

import type {
  ClientOrderHistoryResponse,
  CreateOrderPayload,
  CreateOrderResponse,
  CurrentOrderResponse,
  Order,
  OrderResponse,
  PriceQuoteParams,
  PriceQuoteResponse,
} from "../orders.types";

const CLIENT_ORDER_HISTORY_LIMIT = 20;

export const OrdersService = {
  async getPriceQuote(params: PriceQuoteParams): Promise<number> {
    const { data } = await apiClient.get<PriceQuoteResponse>(
      "/client/orders/price",
      { params },
    );
    return data.price;
  },

  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    const { data } = await apiClient.post<CreateOrderResponse>(
      "/client/orders",
      payload,
    );
    return data.order;
  },

  async getCurrentOrder(role: "driver" | "client"): Promise<Order | null> {
    const { data } = await apiClient.get<CurrentOrderResponse>(
      `/${role}/orders/current`,
    );
    return data.order;
  },

  async getClientOrderHistory(
    cursor?: string,
  ): Promise<ClientOrderHistoryResponse> {
    const { data } = await apiClient.get<ClientOrderHistoryResponse>(
      "/client/orders",
      {
        params: {
          limit: CLIENT_ORDER_HISTORY_LIMIT,
          ...(cursor ? { cursor } : {}),
        },
      },
    );
    return data;
  },

  async cancelClientOrder(orderId: string): Promise<Order> {
    const { data } = await apiClient.patch<OrderResponse>(
      `/client/orders/${orderId}/cancel`,
    );
    return data.order;
  },

  async cancelDriverOrder(orderId: string): Promise<Order> {
    const { data } = await apiClient.patch<OrderResponse>(
      `/driver/orders/${orderId}/cancel`,
    );
    return data.order;
  },

  async markOrderArrived(orderId: string): Promise<Order> {
    const { data } = await apiClient.patch<OrderResponse>(
      `/driver/orders/${orderId}/arrive`,
    );
    return data.order;
  },

  async startOrder(orderId: string): Promise<Order> {
    const { data } = await apiClient.patch<OrderResponse>(
      `/driver/orders/${orderId}/start`,
    );
    return data.order;
  },

  async completeOrder(orderId: string): Promise<Order> {
    const { data } = await apiClient.patch<OrderResponse>(
      `/driver/orders/${orderId}/complete`,
    );
    return data.order;
  },
};
