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

export type AppointmentHistoryFilterStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED";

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
  status?: AppointmentHistoryFilterStatus;
};

export type CancelAppointmentResponse = {
  appointmentId: string;
  status: "CANCELLED";
};

export type DoctorAppointment = {
  id: string;
  doctorId: string;
  patientId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  createdAt: string;
  patient: {
    user: {
      firstName: string;
      lastName: string;
    };
  };
};

export type DoctorAppointmentHistory = {
  timezone: string;
  appointments: DoctorAppointment[];
  pagination: AppointmentPagination;
};

export type AdminAppointment = {
  id: string;
  patientId: string;
  doctorId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  createdAt: string;
  patient: {
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
  doctor: {
    user: {
      firstName: string;
      lastName: string;
    };
  };
};

export type AdminAppointmentHistory = {
  appointments: AdminAppointment[];
  pagination: AppointmentPagination;
};

export type AdminAppointmentStatistics = {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  completed: number;
  rejected: number;
};
