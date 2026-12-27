import { after, before, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { buildApp } from "../../app.js";

// Prisma is stubbed, so no database is needed.
process.env.DATABASE_URL ||= "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET ||= "test-only-secret";

const app = buildApp();
const doctorId = randomUUID();

// 2099-01-05 is a Monday; 09:00-10:00 gives two 30 minute slots.
const date = "2099-01-05";
let doctorIsActive = true;

before(async () => {
  await app.ready();

  app.prisma.doctorProfile.findUnique = (async () => ({
    id: doctorId,
    timezone: "Asia/Kolkata",
    user: { isActive: doctorIsActive },
    weeklyAvailability: [
      { dayOfWeek: "MONDAY", startMinute: 540, endMinute: 600 },
    ],
    availabilityExceptions: [],
  })) as never;

  app.prisma.appointment.findMany = (async () => []) as never;
});

beforeEach(() => {
  doctorIsActive = true;
});

after(async () => {
  await app.close();
});

function getAvailability() {
  return app.inject({
    method: "GET",
    url: `/api/v1/appointments/availability?doctorId=${doctorId}&date=${date}`,
  });
}

describe("Appointment availability API", () => {
  it("should return the slots of an active doctor", async () => {
    const response = await getAvailability();

    assert.equal(response.statusCode, 200);
    assert.equal(response.json().data.slots.length, 2);
  });

  it("should hide slots that have already started", async () => {
    // 09:15 in Asia/Kolkata on the requested date.
    mock.timers.enable({
      apis: ["Date"],
      now: new Date(`${date}T03:45:00.000Z`),
    });

    try {
      const response = await getAvailability();

      assert.deepEqual(response.json().data.slots, [
        {
          startAt: `${date}T04:00:00.000Z`,
          endAt: `${date}T04:30:00.000Z`,
        },
      ]);
    } finally {
      mock.timers.reset();
    }
  });

  it("should return 404 for a deactivated doctor", async () => {
    doctorIsActive = false;

    const response = await getAvailability();

    assert.equal(response.statusCode, 404);
  });
});
