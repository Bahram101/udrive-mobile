import { BottomTabBarHeightContext } from "@react-navigation/bottom-tabs";
import { useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const FLOATING_CARD_BOTTOM_MARGIN = 16;

export function useFloatingCardBottomOffset() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  return (tabBarHeight ? 0 : insets.bottom) + FLOATING_CARD_BOTTOM_MARGIN;
}
