export type Order = {
  id: string;
  clientId: string;
  driverId: string | null;
  fromAddress: string;
  toAddress: string | null;
  status: OrderStatus;
  fromLat: number | null;
  fromLng: number | null;
  toLat: number | null;
  toLng: number | null;
  price: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledBy: OrderCancelledBy | null;
  driver?: { name: string; lat: number | null; lng: number | null } | null;
  clientContact?: OrderClientContact | null;
};

export type OrderClientContact = {
  name: string;
  phone: string;
};

export type OrderCancelledBy = "CLIENT" | "DRIVER";

export type OrderStatus =
  | "NEW"
  | "ACCEPTED"
  | "ARRIVED"
  | "STARTED"
  | "COMPLETED"
  | "CANCELLED";

export type CreateOrderPayload = {
  fromAddress: string;
  fromLat: number;
  fromLng: number;
  toAddress?: string;
  toLat?: number;
  toLng?: number;
};

export type PriceQuoteParams = {
  fromLat: number;
  fromLng: number;
  toLat?: number;
  toLng?: number;
};

export type PriceQuoteResponse = {
  price: number;
};

export type OrderResponse = {
  order: Order;
};

export type CurrentOrderResponse = {
  order: Order;
};

export type CreateOrderResponse = OrderResponse;

export type ClientOrderHistoryResponse = {
  orders: Order[];
  nextCursor: string | null;
};
