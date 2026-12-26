import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

export const SAVED_ADDRESSES_LIMIT = 20;
export const SAVED_ADDRESS_TITLE_MAX_LENGTH = 40;
export const SAVED_ADDRESS_TEXT_MAX_LENGTH = 200;

export const ADDRESS_SEARCH_MIN_CHARS = 2;
export const ADDRESS_SEARCH_LIMIT = 10;
export const ADDRESS_SEARCH_DEBOUNCE_MS = 300;

export const SAVED_ADDRESS_QUICK_TITLES = ["Дом", "Работа"] as const;

export const SAVED_ADDRESS_ICON_BY_TITLE: Record<string, IoniconName> = {
  Дом: "home-outline",
  Работа: "briefcase-outline",
};

export const DEFAULT_SAVED_ADDRESS_ICON: IoniconName = "bookmark-outline";

export function getSavedAddressIcon(title: string): IoniconName {
  const normalized = title.trim();
  return Object.hasOwn(SAVED_ADDRESS_ICON_BY_TITLE, normalized)
    ? SAVED_ADDRESS_ICON_BY_TITLE[normalized]
    : DEFAULT_SAVED_ADDRESS_ICON;
}
