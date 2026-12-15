const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

// Fail the store build on the EAS builder instead of shipping an app with
// a blank map or a backend Android refuses to reach (cleartext http).
if (
  process.env.EAS_BUILD === "true" &&
  process.env.EAS_BUILD_PROFILE === "production"
) {
  if (!googleMapsApiKey) {
    throw new Error("GOOGLE_MAPS_API_KEY is not set for the production build.");
  }
  if (!apiUrl?.startsWith("https://")) {
    throw new Error(
      "EXPO_PUBLIC_API_URL must be an https:// URL in production.",
    );
  }
} else if (!googleMapsApiKey) {
  console.warn(
    "WARNING: GOOGLE_MAPS_API_KEY is not set in the environment. Google Maps will not work on Android.",
  );
}

module.exports = {
  expo: {
    name: "uDrive",
    slug: "udrive-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "udrive-mobile",
    // The UI is light-only (GluestackUIProvider mode="light").
    userInterfaceStyle: "light",
    // react-native-maps has no web support, and Expo Router's web SSR
    // crashes trying to render screens that import it — the app is
    // mobile-only, so web is excluded rather than worked around.
    platforms: ["ios", "android"],
    // newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.bahram101.udrive",
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        UIBackgroundModes: ["location"],
      },
    },
    android: {
      package: "kz.udrive.taxi",
      // In EAS builds this comes from the GOOGLE_SERVICES_JSON file
      // environment variable, so the real credentials never touch git.
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? "./google-services.json",
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
      },
      // edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      config: {
        googleMaps: {
          apiKey: googleMapsApiKey || "",
        },
      },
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
