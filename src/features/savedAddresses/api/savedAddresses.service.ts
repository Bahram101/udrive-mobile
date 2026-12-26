import { apiClient } from "@/lib/api/client";

import { ADDRESS_SEARCH_LIMIT } from "../savedAddresses.constants";
import type {
  AddressSearchItem,
  AddressSearchResponse,
  CreateSavedAddressPayload,
  CreateSavedAddressResponse,
  DeleteSavedAddressResponse,
  SavedAddress,
  SavedAddressesResponse,
} from "../savedAddresses.types";

export const SavedAddressesService = {
  async getSavedAddresses(): Promise<SavedAddress[]> {
    const { data } = await apiClient.get<SavedAddressesResponse>(
      "/client/saved-addresses",
    );
    return data.addresses;
  },

  async createSavedAddress(
    payload: CreateSavedAddressPayload,
  ): Promise<SavedAddress> {
    const { data } = await apiClient.post<CreateSavedAddressResponse>(
      "/client/saved-addresses",
      payload,
    );
    return data.address;
  },

  async deleteSavedAddress(id: string): Promise<void> {
    await apiClient.delete<DeleteSavedAddressResponse>(
      `/client/saved-addresses/${id}`,
    );
  },

  async searchAddresses(query: string): Promise<AddressSearchItem[]> {
    const { data } = await apiClient.get<AddressSearchResponse>(
      "/addresses/search",
      {
        params: {
          q: query,
          limit: ADDRESS_SEARCH_LIMIT,
        },
      },
    );
    return data.items;
  },
};
