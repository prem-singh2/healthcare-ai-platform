export type AppointmentSlot = {
  startAt: string;
  endAt: string;
};

export type DoctorAvailability = {
  doctorId: string;
  date: string;
  timezone: string;
  durationMinutes: number;
  slots: AppointmentSlot[];
};

export type CreateAppointmentInput = {
  doctorId: string;
  startAt: string;
};

export type CreatedAppointment = {
  id: string;
  patientId: string;
  doctorId: string;
  startAt: string;
  endAt: string;
  status: "PENDING" | "CONFIRMED";
  createdAt: string;
};

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "REJECTED";

export type PatientAppointment = {
  id: string;
  doctorId: string;
  patientId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  createdAt: string;
  doctor: {
    specialty: string;
    timezone: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
};

export type AppointmentPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PatientAppointmentHistory = {
  appointments: PatientAppointment[];
  pagination: AppointmentPagination;
};

export type AppointmentHistoryParams = {
  page?: number;
  limit?: number;
  status?: AppointmentStatus;
};

export type CancelAppointmentResponse = {
  appointmentId: string;
  status: "CANCELLED";
};
