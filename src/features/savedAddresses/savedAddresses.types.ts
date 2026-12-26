export type SavedAddress = {
  id: string;
  title: string;
  address: string;
  lat: number;
  lng: number;
  createdAt: string;
};

export type SavedAddressesResponse = {
  addresses: SavedAddress[];
};

export type CreateSavedAddressPayload = {
  title: string;
  address: string;
  lat: number;
  lng: number;
};

export type CreateSavedAddressResponse = {
  address: SavedAddress;
};

export type DeleteSavedAddressResponse = {
  ok: boolean;
};

export type AddressSearchItem = {
  id: string;
  street: string;
  houseNumber: string;
  lat: number;
  lng: number;
};

export type AddressSearchResponse = {
  items: AddressSearchItem[];
};
