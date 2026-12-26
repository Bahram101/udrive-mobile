import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ComponentProps } from "react";

import { COLORS } from "@/constants/theme";

export type AppTab = {
  name: string;
  title: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

type Props = {
  tabs: readonly AppTab[];
};

const SCREEN_OPTIONS = {
  headerShown: false,
  tabBarActiveTintColor: COLORS.brand[700],
  tabBarInactiveTintColor: "#a3a3a3",
} as const;

export default function AppTabs({ tabs }: Props) {
  return (
    <Tabs screenOptions={SCREEN_OPTIONS}>
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            // expo-router типизирует color как RN ColorValue (включает null в RN 0.88),
            // а Ionicons — нет; реально сюда всегда приходит строка из tabBar*TintColor.
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
