import { Ionicons } from "@expo/vector-icons";
import cn from "clsx";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { COLORS } from "@/constants/theme";
import { formatDateTime } from "@/lib/date";

import type { Order, OrderCancelledBy, OrderStatus } from "../orders.types";

const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Ожидает водителя",
  ACCEPTED: "Принят",
  ARRIVED: "Водитель на месте",
  STARTED: "В пути",
  COMPLETED: "Завершён",
  CANCELLED: "Отменён",
};

const CANCELLED_BY_SUFFIX: Record<OrderCancelledBy, string> = {
  CLIENT: "вами",
  DRIVER: "водителем",
};

const STATUS_BADGE_STYLES: Partial<
  Record<OrderStatus, { container: string; text: string }>
> = {
  COMPLETED: {
    container: "bg-success-600/15",
    text: "text-success-700",
  },
  CANCELLED: {
    container: "bg-destructive/10",
    text: "text-destructive",
  },
};

const DEFAULT_BADGE_STYLE = {
  container: "bg-brand-100",
  text: "text-brand-800",
};

type OrderCardProps = {
  order: Order;
  highlighted?: boolean;
  showDate?: boolean;
};

export function OrderCard({
  order,
  highlighted = false,
  showDate = false,
}: OrderCardProps) {
  const badgeStyle = STATUS_BADGE_STYLES[order.status] ?? DEFAULT_BADGE_STYLE;
  const statusLabel =
    order.status === "CANCELLED" && order.cancelledBy
      ? `${STATUS_LABELS[order.status]} ${CANCELLED_BY_SUFFIX[order.cancelledBy]}`
      : STATUS_LABELS[order.status];

  const rawDate = showDate
    ? (order.completedAt ?? order.cancelledAt ?? order.createdAt)
    : null;
  const formattedDate = rawDate ? formatDateTime(rawDate) : "";

  return (
    <View
      className={cn(
        "gap-3 rounded-2xl border p-4",
        highlighted
          ? "border-brand-400 bg-brand-50"
          : "border-border bg-muted",
      )}
    >
      <View className="flex-row items-center justify-between gap-2">
        <View
          className={cn(
            "self-start rounded-full px-2.5 py-1",
            badgeStyle.container,
          )}
        >
          <Text className={cn("text-xs font-semibold", badgeStyle.text)}>
            {statusLabel}
          </Text>
        </View>

        {order.price != null && (
          <Text className="text-lg font-bold">
            {order.price.toLocaleString("ru-RU")} ₸
          </Text>
        )}
      </View>

      {formattedDate !== "" && (
        <Text className="text-xs text-muted-foreground">{formattedDate}</Text>
      )}

      {order.driver?.name && (
        <View className="flex-row items-center gap-2">
          <Ionicons name="person" size={16} color={COLORS.brand[800]} />
          <Text className="text-sm font-semibold">{order.driver.name}</Text>
        </View>
      )}

      <View className="gap-2">
        <View className="flex-row items-start gap-2">
          <Ionicons
            name="location"
            size={16}
            color={COLORS.brand[800]}
            style={{ marginTop: 2 }}
          />
          <Text className="flex-1 text-sm font-semibold">
            {order.fromAddress}
          </Text>
        </View>

        {order.toAddress && (
          <View className="flex-row items-start gap-2">
            <Ionicons
              name="flag-outline"
              size={16}
              color="#737373"
              style={{ marginTop: 2 }}
            />
            <Text className="flex-1 text-sm text-muted-foreground">
              {order.toAddress}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
