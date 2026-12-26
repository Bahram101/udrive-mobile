// Mirrors the "brand" palette in tailwind.config.js — for the few spots
// (native props like Ionicons `color`, MapView `pinColor`, tabBarActiveTintColor)
// that can't consume a Tailwind className and need a raw color value.
export const COLORS = {
  brand: {
    50: "#faf5ff",
    100: "#f3e8ff",
    200: "#e9d5ff",
    300: "#d8b4fe",
    400: "#c084fc",
    500: "#a855f7",
    600: "#9333ea",
    700: "#7e22ce",
    800: "#6b21a8",
    900: "#581c87",
    950: "#3b0764",
  },
  alert: {
    600: "#dc2626",
    700: "#b91c1c",
  },
  map: {
    destination: "#16a34a",
  },
} as const;

export const CARD_SHADOW = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.12,
  shadowRadius: 8,
  elevation: 6,
} as const;
