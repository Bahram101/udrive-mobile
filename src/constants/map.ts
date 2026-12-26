export const DEFAULT_MAP_STYLE_URL =
  "https://tiles.openfreemap.org/styles/liberty";

export const MAP_STYLE_URL =
  process.env.EXPO_PUBLIC_MAP_STYLE_URL?.trim() || DEFAULT_MAP_STYLE_URL;

export const DEFAULT_MAP_CENTER = {
  latitude: 43.5333,
  longitude: 79.4667,
} as const;

export const USER_LOCATION_ZOOM = 15;
export const CAMERA_ANIMATION_DURATION_MS = 500;
