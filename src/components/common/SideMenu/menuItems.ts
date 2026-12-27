import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import type { ComponentProps } from "react";

export type MenuItemConfig = {
  key: string;
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  href?: Href;
  badge?: string;
};

export const MENU_ITEMS: MenuItemConfig[] = [
  { key: "city", label: "Город", icon: "car-outline", href: "/city" },
  {
    key: "groceries",
    label: "Продукты за 15 минут",
    icon: "flash-outline",
    badge: "NEW",
  },
  { key: "payments", label: "Способы оплаты", icon: "card-outline" },
  {
    key: "settings",
    label: "Настройки",
    icon: "settings-outline",
    href: "/settings",
  },
  {
    key: "support",
    label: "Поддержка",
    icon: "help-circle-outline",
    href: "/support",
  },
];
