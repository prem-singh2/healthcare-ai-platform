import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { buildApp } from "../../app.js";

// These tests stub Prisma, so they run without a database. The values below
// only need to exist; a real .env takes precedence.
process.env.DATABASE_URL ||= "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET ||= "test-only-secret";

const app = buildApp();
const doctorId = randomUUID();

before(async () => {
  await app.ready();

  app.prisma.doctorProfile.findUnique = (async (args: {
    where: { id: string };
  }) =>
    args.where.id === doctorId
      ? {
          id: doctorId,
          specialty: "Cardiology",
          timezone: "Asia/Kolkata",
        }
      : null) as never;
});

after(async () => {
  await app.close();
});

describe("Doctor API", () => {
  it("should return doctor details", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/api/v1/doctors/${doctorId}`,
    });

    assert.equal(response.statusCode, 200);

    const body = response.json();

    assert.equal(body.success, true);
    assert.equal(body.data.id, doctorId);
  });

  it("should return 400 for invalid doctor ID", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/v1/doctors/abc",
    });

    assert.equal(response.statusCode, 400);
  });

  it("should return 404 when doctor does not exist", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/api/v1/doctors/${randomUUID()}`,
    });

    assert.equal(response.statusCode, 404);
  });
});
