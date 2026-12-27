import type { ApiSuccessResponse, ApiErrorResponse } from "@/lib/api/types";
import type {
  DoctorAvailability,
  CreateAppointmentInput,
  CreatedAppointment,
  DoctorAppointmentHistory,
  PatientAppointmentHistory,
  CancelAppointmentResponse,
  AdminAppointmentHistory,
  AppointmentHistoryParams,
  AdminAppointmentStatistics,
} from "./appointment.types";

export async function getAvailableSlots(
  doctorId: string,
  date: string,
): Promise<ApiSuccessResponse<DoctorAvailability>> {
  const params = new URLSearchParams({
    doctorId,
    date,
  });

  const response = await fetch(
    `/api/appointments/availability?${params.toString()}`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    },
  );

  const result: ApiSuccessResponse<DoctorAvailability> | ApiErrorResponse =
    await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.success === false
        ? result.error.message
        : "Unable to retrieve available slots",
    );
  }

  return result;
}

export async function createAppointment(
  input: CreateAppointmentInput,
): Promise<ApiSuccessResponse<CreatedAppointment>> {
  const response = await fetch("/api/appointments", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(input),
    cache: "no-store",
  });

  const result: ApiSuccessResponse<CreatedAppointment> | ApiErrorResponse =
    await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.success === false
        ? result.error.message
        : "Unable to create appointment",
    );
  }

  return result;
}

export async function getPatientAppointmentHistory(
  options: AppointmentHistoryParams = {},
): Promise<ApiSuccessResponse<PatientAppointmentHistory>> {
  const params = new URLSearchParams();

  if (options.page !== undefined) {
    params.set("page", String(options.page));
  }

  if (options.limit !== undefined) {
    params.set("limit", String(options.limit));
  }

  if (options.status) {
    params.set("status", options.status);
  }

  const query = params.toString();

  const response = await fetch(
    `/api/appointments/history${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    },
  );

  const result:
    | ApiSuccessResponse<PatientAppointmentHistory>
    | ApiErrorResponse = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.success === false
        ? result.error.message
        : "Unable to retrieve appointment history",
    );
  }

  return result;
}

export async function cancelAppointment(
  appointmentId: string,
): Promise<ApiSuccessResponse<CancelAppointmentResponse>> {
  const response = await fetch(
    `/api/appointments/${encodeURIComponent(appointmentId)}/cancel`,
    {
      method: "POST",
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  const result:
    | ApiSuccessResponse<CancelAppointmentResponse>
    | ApiErrorResponse = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.success === false
        ? result.error.message
        : "Unable to cancel appointment",
    );
  }

  return result;
}

export async function getDoctorAppointmentHistory(
  options: AppointmentHistoryParams = {},
): Promise<ApiSuccessResponse<DoctorAppointmentHistory> | ApiErrorResponse> {
  const params = new URLSearchParams();

  if (options.page) {
    params.set("page", String(options.page));
  }

  if (options.limit) {
    params.set("limit", String(options.limit));
  }

  if (options.status) {
    params.set("status", options.status);
  }

  const query = params.toString();

  const response = await fetch(
    `/api/appointments/doctor/me${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    },
  );

  const result = await response.json();

  return result as
    | ApiSuccessResponse<DoctorAppointmentHistory>
    | ApiErrorResponse;
}

export type DoctorAppointmentAction =
  | "confirm"
  | "reject"
  | "doctor-cancel"
  | "complete";

export async function updateDoctorAppointmentStatus(
  appointmentId: string,
  action: DoctorAppointmentAction,
): Promise<ApiSuccessResponse<unknown> | ApiErrorResponse> {
  const response = await fetch(
    `/api/appointments/${encodeURIComponent(appointmentId)}/${action}`,
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    },
  );

  const result = await response.json();

  return result as ApiSuccessResponse<unknown> | ApiErrorResponse;
}

export async function getAdminAppointmentHistory(
  options: AppointmentHistoryParams = {},
): Promise<ApiSuccessResponse<AdminAppointmentHistory> | ApiErrorResponse> {
  const params = new URLSearchParams();

  if (options.page) {
    params.set("page", String(options.page));
  }

  if (options.limit) {
    params.set("limit", String(options.limit));
  }

  if (options.status) {
    params.set("status", options.status);
  }

  const query = params.toString();

  const response = await fetch(
    `/api/appointments/admin${query ? `?${query}` : ""}`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    },
  );

  const result = await response.json();

  return result as
    | ApiSuccessResponse<AdminAppointmentHistory>
    | ApiErrorResponse;
}

export async function getAdminAppointmentStatistics(): Promise<
  ApiSuccessResponse<AdminAppointmentStatistics> | ApiErrorResponse
> {
  const response = await fetch("/api/appointments/admin/statistics", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  return result;
}
