// Fills the database with demo accounts and appointments.
//   npm run seed:demo -w @healthcare/api
// Safe to run again: it only replaces data that belongs to @demo.test accounts.
// The password is public, so never run this against a production database.
import argon2 from "argon2";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  PrismaClient,
  type AppointmentStatus,
  type UserRole,
  type Weekday,
} from "../generated/prisma/client.js";

dotenv.config({
  path: fileURLToPath(new URL("../../../../.env", import.meta.url)),
});

const DEMO_DOMAIN = "@demo.test";
const DEMO_PASSWORD = "Demo@1234567";
const WEEKDAYS: Weekday[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

// The first doctor and patient are the accounts shown in the web app.
const doctors = [
  { key: "doctor", firstName: "Meera", lastName: "Iyer", specialty: "Cardiology" },
  { key: "doctor2", firstName: "Arjun", lastName: "Mehta", specialty: "Dermatology" },
  { key: "doctor3", firstName: "Sara", lastName: "Khan", specialty: "Pediatrics" },
  { key: "doctor4", firstName: "Vikram", lastName: "Rao", specialty: "Orthopedics" },
  { key: "doctor5", firstName: "Neha", lastName: "Gupta", specialty: "General Medicine" },
];

const patients = [
  { key: "patient", firstName: "Priya", lastName: "Sharma" },
  { key: "patient2", firstName: "Rahul", lastName: "Verma" },
  { key: "patient3", firstName: "Ananya", lastName: "Das" },
];

// [patient, doctor, days from today, time in India, status]
const appointments: [number, number, number, string, AppointmentStatus][] = [
  [0, 0, -14, "10:00", "COMPLETED"],
  [0, 1, -7, "11:00", "COMPLETED"],
  [0, 2, -3, "15:30", "CANCELLED"],
  [0, 0, 1, "10:30", "CONFIRMED"],
  [0, 1, 3, "16:00", "PENDING"],
  [0, 3, 5, "11:30", "REJECTED"],
  [1, 0, 1, "11:00", "PENDING"],
  [2, 0, 2, "15:00", "PENDING"],
  [1, 0, -2, "12:00", "COMPLETED"],
  [2, 0, 4, "10:00", "CONFIRMED"],
  [1, 4, 6, "17:00", "CONFIRMED"],
];

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL must be set");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const passwordHash = await argon2.hash(DEMO_PASSWORD, {
  type: argon2.argon2id,
});

function upsertUser(
  person: { key: string; firstName: string; lastName: string },
  role: UserRole,
) {
  const email = `${person.key}${DEMO_DOMAIN}`;
  const data = {
    firstName: person.firstName,
    lastName: person.lastName,
    role,
    passwordHash,
    isActive: true,
  };

  return prisma.user.upsert({
    where: { email },
    create: { email, ...data },
    update: data,
  });
}

await upsertUser(
  { key: "admin", firstName: "Demo", lastName: "Admin" },
  "ADMIN",
);

const doctorIds: string[] = [];

for (const [index, doctor] of doctors.entries()) {
  const user = await upsertUser(doctor, "DOCTOR");
  const profile = await prisma.doctorProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      specialty: doctor.specialty,
      licenseNumber: `DEMO-LIC-${index + 1}`,
    },
    update: { specialty: doctor.specialty },
  });

  doctorIds.push(profile.id);

  // 10:00-13:00 and 15:00-18:00, every day.
  await prisma.doctorWeeklyAvailability.deleteMany({
    where: { doctorId: profile.id },
  });
  await prisma.doctorWeeklyAvailability.createMany({
    data: WEEKDAYS.flatMap((dayOfWeek) => [
      { doctorId: profile.id, dayOfWeek, startMinute: 600, endMinute: 780 },
      { doctorId: profile.id, dayOfWeek, startMinute: 900, endMinute: 1080 },
    ]),
  });
}

const patientIds: string[] = [];

for (const patient of patients) {
  const user = await upsertUser(patient, "PATIENT");
  const profile = await prisma.patientProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id },
    update: {},
  });

  patientIds.push(profile.id);
}

const isDemo = { user: { email: { endsWith: DEMO_DOMAIN } } };

await prisma.appointment.deleteMany({
  where: { patient: isDemo, doctor: isDemo },
});
await prisma.notification.deleteMany({
  where: { user: { email: { endsWith: DEMO_DOMAIN } } },
});

let created = 0;

for (const [patient, doctor, days, time, status] of appointments) {
  const day = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const startAt = new Date(`${day}T${time}:00+05:30`);

  try {
    await prisma.appointment.create({
      data: {
        patientId: patientIds[patient]!,
        doctorId: doctorIds[doctor]!,
        startAt,
        endAt: new Date(startAt.getTime() + 30 * 60 * 1000),
        status,
      },
    });
    created++;
  } catch {
    // Someone with a non-demo account already holds this slot.
    console.warn(`Skipped a taken slot on ${day} at ${time}`);
  }
}

const demoUsers = await prisma.user.findMany({
  where: { email: { in: [`patient${DEMO_DOMAIN}`, `doctor${DEMO_DOMAIN}`] } },
  select: { id: true, role: true },
});

await prisma.notification.createMany({
  data: demoUsers.map((user) => ({
    userId: user.id,
    message:
      user.role === "DOCTOR"
        ? "You have new appointment requests waiting for confirmation."
        : "Your appointment with Dr. Meera was confirmed.",
  })),
});

await prisma.$disconnect();

console.log(
  `Demo data ready: ${doctors.length} doctors, ${patients.length} patients, ${created} appointments.`,
);
console.log(`Sign in with admin, doctor or patient ${DEMO_DOMAIN} / ${DEMO_PASSWORD}`);
