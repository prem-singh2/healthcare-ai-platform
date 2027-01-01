import type { Prisma } from "../../generated/prisma/client.js";

/** Tells the other party that an appointment was booked or changed. */
export async function notifyAppointmentChange(
  tx: Prisma.TransactionClient,
  appointmentId: string,
  recipient: "patient" | "doctor",
) {
  const person = {
    select: { userId: true, user: { select: { firstName: true } } },
  } as const;

  const appointment = await tx.appointment.findUniqueOrThrow({
    where: { id: appointmentId },
    select: {
      startAt: true,
      status: true,
      patient: person,
      doctor: {
        select: { ...person.select, timezone: true },
      },
    },
  });

  const { patient, doctor, status, startAt } = appointment;
  const when = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: doctor.timezone,
  }).format(startAt);
  const other = recipient === "patient" ? doctor : patient;
  const otherName = `${recipient === "patient" ? "Dr. " : ""}${other.user.firstName}`;
  const change = status === "PENDING" ? "requested" : status.toLowerCase();

  await tx.notification.create({
    data: {
      userId: recipient === "patient" ? patient.userId : doctor.userId,
      message: `Appointment with ${otherName} on ${when} (${doctor.timezone}) was ${change}.`,
    },
  });
}
