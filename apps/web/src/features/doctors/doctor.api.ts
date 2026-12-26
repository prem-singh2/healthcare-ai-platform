import type { Doctor } from "./doctor.types";
import type {
  UpdateDoctorStatusInput,
  UpdateDoctorStatusResponse,
} from "./doctor.types";

import type { ApiSuccessResponse, ApiErrorResponse } from "@/lib/api/types";

export async function getDoctors(): Promise<ApiSuccessResponse<Doctor[]>> {
  const response = await fetch("/api/doctors", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message ?? "Unable to retrieve doctors");
  }

  return result;
}

export async function getDoctorById(
  doctorId: string,
): Promise<ApiSuccessResponse<Doctor>> {
  const response = await fetch(`/api/doctors/${encodeURIComponent(doctorId)}`, {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message ?? "Unable to retrieve doctor profile",
    );
  }

  return result;
}

export async function updateDoctorStatus(
  doctorId: string,
  input: UpdateDoctorStatusInput,
): Promise<ApiSuccessResponse<UpdateDoctorStatusResponse> | ApiErrorResponse> {
  const response = await fetch(
    `/api/doctors/${encodeURIComponent(doctorId)}/status`,
    {
      method: "PATCH",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
    },
  );

  return response.json();
}
