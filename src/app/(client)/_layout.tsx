import AppTabs, { type AppTab } from "@/components/common/AppTabs";
import { useRegisterPushToken } from "@/features/notifications/hooks/useRegisterPushToken";

const CLIENT_TABS: readonly AppTab[] = [
  { name: "home", title: "Заказать", icon: "car-outline" },
  { name: "history", title: "История", icon: "time-outline" },
  { name: "addresses", title: "Мои адреса", icon: "bookmark-outline" },
];

export default function ClientLayout() {
  useRegisterPushToken("client");

  return <AppTabs tabs={CLIENT_TABS} />;
}
