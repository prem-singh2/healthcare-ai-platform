// End-to-end flow against a real PostgreSQL database. Run the migrations on a
// throwaway database, then set TEST_DATABASE_URL. Skipped when it is not set.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { buildApp } from "../app.js";

const databaseUrl = process.env.TEST_DATABASE_URL;

describe("Appointment flow", { skip: !databaseUrl }, () => {
  let app: ReturnType<typeof buildApp>;
  const run = randomUUID().slice(0, 8);
  const password = "integration-password";
  const email = (name: string) => `${name}-${run}@example.com`;
  const date = "2099-01-05"; // a Monday

  const tokens: Record<string, string> = {};
  let doctorId = "";
  let appointmentId = "";

  async function call(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    url: string,
    options: { as?: string; body?: object } = {},
  ) {
    const response = await app.inject({
      method,
      url: `/api/v1${url}`,
      ...(options.as && {
        headers: { authorization: `Bearer ${tokens[options.as]}` },
      }),
      ...(options.body && { payload: options.body }),
    });

    return { status: response.statusCode, body: response.json() };
  }

  async function register(name: string) {
    const response = await call("POST", "/auth/register", {
      body: {
        firstName: name,
        lastName: "Test",
        email: email(name),
        password,
      },
    });
    assert.equal(response.status, 201);
  }

  async function login(name: string) {
    const response = await call("POST", "/auth/login", {
      body: { email: email(name), password },
    });
    assert.equal(response.status, 200);
    tokens[name] = response.body.data.accessToken;
  }

  const availability = async () =>
    (
      await call(
        "GET",
        `/appointments/availability?doctorId=${doctorId}&date=${date}`,
      )
    ).body.data.slots as { startAt: string }[];

  const book = (as: string, startAt: string) =>
    call("POST", "/appointments", { as, body: { doctorId, startAt } });

  before(async () => {
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET ||= "test-only-secret";

    app = buildApp();
    await app.ready();

    for (const name of ["admin", "asha", "bilal"]) {
      await register(name);
    }

    await app.prisma.user.update({
      where: { email: email("admin") },
      data: { role: "ADMIN" },
    });

    for (const name of ["admin", "asha", "bilal"]) {
      await login(name);
    }
  });

  after(async () => {
    await app.close();
  });

  it("lets an admin create a doctor who can sign in", async () => {
    const response = await call("POST", "/doctors", {
      as: "admin",
      body: {
        firstName: "Meera",
        lastName: "Test",
        email: email("Meera"), // capitals are stored in lowercase
        password,
        specialty: "Cardiology",
        licenseNumber: `LIC-${run}`,
      },
    });

    assert.equal(response.status, 201);
    doctorId = response.body.data.id;
    tokens.doctor = "";
    await login("Meera");
    tokens.doctor = tokens.Meera!;
  });

  it("saves the doctor's weekly hours", async () => {
    const saved = await call("PUT", "/doctors/me/availability/weekly", {
      as: "doctor",
      body: {
        schedules: [
          { dayOfWeek: "MONDAY", startMinute: 540, endMinute: 660 },
        ],
      },
    });
    assert.equal(saved.status, 200);
    assert.equal((await availability()).length, 4);
  });

  it("applies and removes a day off", async () => {
    const url = `/doctors/me/availability/exceptions/${date}`;

    const saved = await call("PUT", url, {
      as: "doctor",
      body: { type: "CLOSED" },
    });
    assert.equal(saved.status, 200);
    assert.equal((await availability()).length, 0);

    const read = await call("GET", "/doctors/me/availability", {
      as: "doctor",
    });
    assert.equal(read.body.data.exceptions[0].date, date);

    assert.equal((await call("DELETE", url, { as: "doctor" })).status, 200);
    assert.equal((await availability()).length, 4);
  });

  it("gives a slot to only one of two simultaneous patients", async () => {
    const [slot] = await availability();

    const results = await Promise.all([
      book("asha", slot!.startAt),
      book("bilal", slot!.startAt),
    ]);

    assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
    assert.equal((await availability()).length, 3);
  });

  it("confirms, completes and notifies", async () => {
    const list = await call("GET", "/appointments/doctor/me", { as: "doctor" });
    appointmentId = list.body.data.appointments[0].id;

    for (const action of ["confirm", "complete"]) {
      const response = await call(
        "POST",
        `/appointments/${appointmentId}/${action}`,
        { as: "doctor" },
      );
      assert.equal(response.status, 200);
    }

    // A completed appointment cannot change again.
    const again = await call(
      "POST",
      `/appointments/${appointmentId}/reject`,
      { as: "doctor" },
    );
    assert.equal(again.status, 409);

    const inbox = await call("GET", "/notifications/me", { as: "doctor" });
    assert.equal(inbox.body.data.unreadCount, 1);
  });

  it("lets a patient cancel and a doctor reject", async () => {
    const [first, second] = await availability();

    const cancelled = await book("asha", first!.startAt);
    const response = await call(
      "POST",
      `/appointments/${cancelled.body.data.id}/cancel`,
      { as: "asha" },
    );
    assert.equal(response.status, 200);

    const rejected = await book("asha", second!.startAt);
    await call("POST", `/appointments/${rejected.body.data.id}/reject`, {
      as: "doctor",
    });

    const history = await call("GET", "/appointments?status=REJECTED", {
      as: "asha",
    });
    assert.equal(history.body.data.appointments.length, 1);

    const inbox = await call("GET", "/notifications/me", { as: "asha" });
    assert.match(inbox.body.data.notifications[0].message, /was rejected/);

    await call("POST", "/notifications/me/read", { as: "asha" });
    const read = await call("GET", "/notifications/me", { as: "asha" });
    assert.equal(read.body.data.unreadCount, 0);
  });

  it("answers 201 or 409, never 500, when many requests collide", async () => {
    const response = await call(
      "GET",
      `/appointments/availability?doctorId=${doctorId}&date=2099-01-12`,
    );

    for (const slot of response.body.data.slots as { startAt: string }[]) {
      const results = await Promise.all(
        Array.from({ length: 8 }, (_, index) =>
          book(index % 2 ? "asha" : "bilal", slot.startAt),
        ),
      );

      assert.deepEqual(
        results.map((result) => result.status).sort(),
        [201, 409, 409, 409, 409, 409, 409, 409],
      );
    }
  });

  it("keeps roles apart", async () => {
    assert.equal(
      (await call("GET", "/appointments/admin", { as: "asha" })).status,
      403,
    );
    assert.equal(
      (await call("GET", "/appointments/admin", { as: "admin" })).status,
      200,
    );
  });

  it("locks out a deactivated doctor", async () => {
    const response = await call("PATCH", `/doctors/${doctorId}/status`, {
      as: "admin",
      body: { isActive: false },
    });
    assert.equal(response.status, 200);

    const locked = await call("GET", "/appointments/doctor/me", {
      as: "doctor",
    });
    assert.equal(locked.status, 401);
  });
});
