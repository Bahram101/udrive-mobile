import type { AuthUser } from "@/features/auth/auth.types";

export type UpdateClientProfilePayload = Partial<{
  name: string;
  contactPhone: string | null;
  showContactPhone: boolean;
}>;

export type UpdateClientProfileResponse = {
  user: AuthUser;
};

export type DeleteClientProfileResponse = {
  message: string;
};
