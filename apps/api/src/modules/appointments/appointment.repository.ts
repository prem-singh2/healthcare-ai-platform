import type {
  AppointmentStatus,
  Prisma,
  PrismaClient,
} from "../../generated/prisma/client.js";
import { notifyAppointmentChange } from "../notifications/notification.repository.js";

export function createAppointmentRepository(prisma: PrismaClient) {
  // The status change and its notification are saved in one transaction, so
  // neither can exist without the other.
  function transition(
    where: Prisma.AppointmentWhereInput & { id: string },
    status: AppointmentStatus,
    recipient: "patient" | "doctor",
  ) {
    return prisma.$transaction(async (tx) => {
      const result = await tx.appointment.updateMany({
        where,
        data: { status },
      });

      if (result.count > 0) {
        await notifyAppointmentChange(tx, where.id, recipient);
      }

      return result;
    });
  }

  return {
    findDoctorScheduleData(doctorId: string, date: Date) {
      return prisma.doctorProfile.findUnique({
        where: { id: doctorId },
        select: {
          id: true,
          timezone: true,
          user: { select: { isActive: true } },

          weeklyAvailability: {
            orderBy: {
              startMinute: "asc",
            },
          },

          availabilityExceptions: {
            where: { date },
            include: {
              windows: {
                orderBy: {
                  startMinute: "asc",
                },
              },
            },
          },
        },
      });
    },

    findBlockingAppointments(
      doctorId: string,
      dayStartUtc: Date,
      dayEndUtc: Date,
    ) {
      return prisma.appointment.findMany({
        where: {
          doctorId,
          status: {
            in: ["PENDING", "CONFIRMED"],
          },
          startAt: {
            lt: dayEndUtc,
          },
          endAt: {
            gt: dayStartUtc,
          },
        },
        select: {
          id: true,
          startAt: true,
          endAt: true,
          status: true,
        },
        orderBy: {
          startAt: "asc",
        },
      });
    },
    findDoctorById(doctorId: string) {
      return prisma.doctorProfile.findUnique({
        where: { id: doctorId },
        select: {
          id: true,
          timezone: true,
        },
      });
    },

    findPatientById(patientId: string) {
      return prisma.patientProfile.findUnique({
        where: { id: patientId },
        select: { id: true },
      });
    },

    findPatientByUserId(userId: string) {
      return prisma.patientProfile.findUnique({
        where: { userId },
        select: { id: true },
      });
    },

    create(data: {
      patientId: string;
      doctorId: string;
      startAt: Date;
      endAt: Date;
    }) {
      return prisma.$transaction(async (tx) => {
        // Queue bookings for the same doctor. Without this, simultaneous
        // inserts can deadlock on the overlap constraint and fail with a 500.
        // The constraint is still what prevents double booking.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${data.doctorId}))`;

        const appointment = await tx.appointment.create({
          data: {
            patientId: data.patientId,
            doctorId: data.doctorId,
            startAt: data.startAt,
            endAt: data.endAt,
          },
          select: {
            id: true,
            patientId: true,
            doctorId: true,
            startAt: true,
            endAt: true,
            status: true,
            createdAt: true,
          },
        });

        await notifyAppointmentChange(tx, appointment.id, "doctor");

        return appointment;
      });
    },

    cancelIfCancellable(appointmentId: string, patientId: string) {
      return transition(
        {
          id: appointmentId,
          patientId,
          status: { in: ["PENDING", "CONFIRMED"] },
        },
        "CANCELLED",
        "doctor",
      );
    },

    findAppointmentStatusById(appointmentId: string) {
      return prisma.appointment.findUnique({
        where: {
          id: appointmentId,
        },
        select: {
          id: true,
          status: true,
        },
      });
    },

    findPatientAppointments(
      patientId: string,
      options: {
        skip: number;
        take: number;
        status?: AppointmentStatus;
      },
    ) {
      return prisma.appointment.findMany({
        where: {
          patientId,
          ...(options.status && {
            status: options.status,
          }),
        },
        skip: options.skip,
        take: options.take,
        orderBy: {
          startAt: "desc",
        },
        select: {
          id: true,
          doctorId: true,
          patientId: true,
          startAt: true,
          endAt: true,
          status: true,
          createdAt: true,
          doctor: {
            select: {
              specialty: true,
              timezone: true,
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    },
    findDoctorAppointments(
      doctorId: string,
      options: {
        skip: number;
        take: number;
        status?: AppointmentStatus;
      },
    ) {
      return prisma.appointment.findMany({
        where: {
          doctorId,
          ...(options.status && {
            status: options.status,
          }),
        },
        skip: options.skip,
        take: options.take,
        orderBy: {
          startAt: "asc",
        },
        select: {
          id: true,
          doctorId: true,
          patientId: true,
          startAt: true,
          endAt: true,
          status: true,
          createdAt: true,
          patient: {
            select: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    },

    findDoctorByUserId(userId: string) {
      return prisma.doctorProfile.findUnique({
        where: { userId },
        select: {
          id: true,
          timezone: true,
        },
      });
    },

    countPatientAppointments(
      patientId: string,
      status?: AppointmentStatus,
    ) {
      return prisma.appointment.count({
        where: {
          patientId,
          ...(status && {
            status,
          }),
        },
      });
    },

    countDoctorAppointments(
      doctorId: string,
      status?: AppointmentStatus,
    ) {
      return prisma.appointment.count({
        where: {
          doctorId,
          ...(status && {
            status,
          }),
        },
      });
    },

    findAllAppointments(options: {
      skip: number;
      take: number;
      status?: AppointmentStatus;
    }) {
      return prisma.appointment.findMany({
        where: {
          ...(options.status && { status: options.status }),
        },
        skip: options.skip,
        take: options.take,
        orderBy: { startAt: "asc" },
        select: {
          id: true,
          patientId: true,
          doctorId: true,
          startAt: true,
          endAt: true,
          status: true,
          createdAt: true,
          patient: {
            select: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          doctor: {
            select: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    },

    countAllAppointments(
      status?: AppointmentStatus,
    ) {
      return prisma.appointment.count({
        where: {
          ...(status && { status }),
        },
      });
    },

    confirmAppointmentIfPending(appointmentId: string, doctorId: string) {
      return transition(
        { id: appointmentId, doctorId, status: "PENDING" },
        "CONFIRMED",
        "patient",
      );
    },

    rejectAppointmentIfPending(appointmentId: string, doctorId: string) {
      return transition(
        { id: appointmentId, doctorId, status: "PENDING" },
        "REJECTED",
        "patient",
      );
    },

    cancelConfirmedAppointmentByDoctor(appointmentId: string, doctorId: string) {
      return transition(
        { id: appointmentId, doctorId, status: "CONFIRMED" },
        "CANCELLED",
        "patient",
      );
    },

    completeAppointmentIfConfirmed(appointmentId: string, doctorId: string) {
      return transition(
        { id: appointmentId, doctorId, status: "CONFIRMED" },
        "COMPLETED",
        "patient",
      );
    },
  };
}
