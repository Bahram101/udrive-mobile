const apiUrl = process.env.EXPO_PUBLIC_API_URL;

const PRODUCTION_VARIANT = {
  appId: "kz.udrive.taxi",
  name: "uDrive",
  scheme: "udrive-mobile",
};

const VARIANTS = {
  development: {
    appId: "kz.udrive.taxi.local",
    name: "uDrive (Local)",
    scheme: "udrive-mobile-local",
  },
  staging: {
    appId: "kz.udrive.taxi.dev",
    name: "uDrive (Dev)",
    scheme: "udrive-mobile-dev",
  },
};

const appVariant = process.env.APP_VARIANT;

if (appVariant && !Object.hasOwn(VARIANTS, appVariant)) {
  throw new Error(
    `Unknown APP_VARIANT "${appVariant}". Expected one of: ${Object.keys(VARIANTS).join(", ")}, or unset for production.`,
  );
}

const variant = appVariant ? VARIANTS[appVariant] : PRODUCTION_VARIANT;

if (
  process.env.EAS_BUILD === "true" &&
  process.env.EAS_BUILD_PROFILE === "production"
) {
  if (!apiUrl?.startsWith("https://")) {
    throw new Error(
      "EXPO_PUBLIC_API_URL must be an https:// URL in production.",
    );
  }
}

module.exports = {
  expo: {
    name: variant.name,
    slug: "udrive-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: variant.scheme,
    userInterfaceStyle: "light",
    platforms: ["ios", "android"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: variant.appId,
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        UIBackgroundModes: ["location"],
      },
    },
    android: {
      package: variant.appId,
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? "./google-services.json",
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      predictiveBackGestureEnabled: false,
      permissions: [
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_BACKGROUND_LOCATION",
        "android.permission.FOREGROUND_SERVICE",
        "android.permission.FOREGROUND_SERVICE_LOCATION",
      ],
    },
    plugins: [
      "expo-router",
      "@maplibre/maplibre-react-native",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
        },
      ],
      "expo-secure-store",
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "uDrive использует ваше местоположение, чтобы водитель мог вас найти или чтобы передавать ваше местоположение пассажирам.",
          locationAlwaysAndWhenInUsePermission:
            "uDrive использует ваше местоположение в фоновом режиме, чтобы пассажиры всегда видели вас на карте.",
          locationAlwaysPermission:
            "uDrive использует ваше местоположение в фоновом режиме, чтобы пассажиры всегда видели вас на карте.",
          isAndroidBackgroundLocationEnabled: true,
          isIosBackgroundLocationEnabled: true,
        },
      ],
      "expo-font",
      "expo-image",
      "expo-status-bar",
      "expo-web-browser",
      [
        "expo-notifications",
        {
          // Android draws the status-bar icon from its alpha channel only, so
          // a full-colour app icon would render as a solid square.
          icon: "./assets/images/android-icon-monochrome.png",
          color: "#9333ea",
          sounds: ["./assets/sounds/alarm.wav", "./assets/sounds/arrived.wav"],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: "6280ab0f-7914-45ae-ad29-4afbc7ca9048",
      },
    },
    owner: "udrive-team",
  },
};
