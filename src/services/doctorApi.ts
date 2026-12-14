import type { DashboardStats, Doctor, DoctorFormData } from "../types/doctor";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) {
        message = String(errBody.detail);
      }
    } catch {
      // Ignore JSON parsing failure for non-JSON error responses
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function fetchDoctors(): Promise<Doctor[]> {
  const response = await fetch(`${API_BASE_URL}/doctors`);
  return handleResponse<Doctor[]>(response);
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
  return handleResponse<DashboardStats>(response);
}

export async function createDoctor(
  data: DoctorFormData
): Promise<{ message: string; id: string }> {
  const response = await fetch(`${API_BASE_URL}/doctors`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return handleResponse<{ message: string; id: string }>(response);
}

export async function updateDoctor(
  doctorId: string,
  data: Partial<DoctorFormData>
): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return handleResponse<{ message: string }>(response);
}

export async function deleteDoctorById(
  doctorId: string
): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}`, {
    method: "DELETE",
  });
  return handleResponse<{ message: string }>(response);
}
