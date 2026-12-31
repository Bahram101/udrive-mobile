import { apiClient } from "@/lib/api/client";

import type {
  DeleteClientProfileResponse,
  UpdateClientProfilePayload,
  UpdateClientProfileResponse,
} from "../client.types";

export const ClientService = {
  async updateProfile(
    payload: UpdateClientProfilePayload,
  ): Promise<UpdateClientProfileResponse> {
    const { data } = await apiClient.patch<UpdateClientProfileResponse>(
      "/client/profile",
      payload,
    );
    return data;
  },

  async deleteProfile(): Promise<DeleteClientProfileResponse> {
    const { data } = await apiClient.delete<DeleteClientProfileResponse>(
      "/client/profile",
    );
    return data;
  },
};
