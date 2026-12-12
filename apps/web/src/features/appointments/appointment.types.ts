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
