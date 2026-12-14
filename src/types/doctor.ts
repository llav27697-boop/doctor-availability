export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  available_days: string;
  available_time: string;
  is_available?: boolean;
}

export interface DoctorFormData {
  name: string;
  specialization: string;
  available_days: string;
  available_time: string;
  is_available: boolean;
}

export interface DashboardStats {
  total_doctors: number;
  available_doctors: number;
  unavailable_doctors: number;
  specializations_count?: number;
}

export type AvailabilityFilter = "all" | "available" | "unavailable";
