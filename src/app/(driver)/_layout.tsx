import AppTabs, { type AppTab } from "@/components/common/AppTabs";
import { useRegisterPushToken } from "@/features/notifications/hooks/useRegisterPushToken";

const DRIVER_TABS: readonly AppTab[] = [
  { name: "home", title: "Лента заказов", icon: "list-outline" },
  { name: "statistics", title: "Статистика", icon: "grid-outline" },
  { name: "wallet", title: "Кошелёк", icon: "wallet-outline" },
];

export default function DriverLayout() {
  useRegisterPushToken();

  return <AppTabs tabs={DRIVER_TABS} />;
}
