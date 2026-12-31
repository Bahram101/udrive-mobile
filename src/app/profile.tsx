import { ClientProfileScreen } from "@/features/client/components/ClientProfileScreen";
import { DriverProfileScreen } from "@/features/driver/components/DriverProfileScreen";
import { useAuth } from "@/providers/AuthProvider";

export default function ProfileScreen() {
  const { user } = useAuth();

  if (user?.role === "DRIVER") {
    return <DriverProfileScreen />;
  }

  return <ClientProfileScreen />;
}
