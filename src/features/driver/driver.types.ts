export type Driver = {
  id: string;
  userId: string;
  carBrand: string | null;
  carModel: string | null;
  carColor: string | null;
  carNumber: string | null;
  isOnline: boolean;
  rating: number;
  lat: number | null;
  lng: number | null;
  createdAt: string;
  updatedAt: string;
};

export type DriverApplicationStatus =
  | "NOT_SUBMITTED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type DriverApplication = {
  status: DriverApplicationStatus;
  lastName: string | null;
  firstName: string | null;
  iin: string | null;
  carBrand: string | null;
  carModel: string | null;
  carColor: string | null;
  carNumber: string | null;
  rejectionReason: string | null;
  submittedAt: string | null;
};

export type DriverApplicationResponse = {
  application: DriverApplication;
};

export type SubmitDriverApplicationPayload = {
  lastName: string;
  firstName: string;
  iin: string;
  carBrand: string;
  carModel: string;
  carColor: string;
  carNumber: string;
  agreementAccepted: true;
};

export type DriverProfile = {
  carBrand: string | null;
  carModel: string | null;
  carColor: string | null;
  email: string | null;
};

export type UpdateDriverProfilePayload = Partial<{
  email: string;
}>;

export type UpdateDriverStatusPayload = {
  isOnline: boolean;
  lat?: number;
  lng?: number;
};

export type DriverStatusResponse = {
  driver: Driver;
};

export type UpdateDriverStatusResponse = DriverStatusResponse;
