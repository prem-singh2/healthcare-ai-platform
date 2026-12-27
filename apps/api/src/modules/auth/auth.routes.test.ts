import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import argon2 from "argon2";

import { buildApp } from "../../app.js";

// Prisma is stubbed, so no database is needed.
process.env.DATABASE_URL ||= "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET ||= "test-only-secret";

const app = buildApp();

before(async () => {
  await app.ready();

  const passwordHash = await argon2.hash("correct-password");

  app.prisma.user.findUnique = (async () => ({
    id: randomUUID(),
    email: "inactive@example.com",
    passwordHash,
    role: "PATIENT",
    isActive: false,
  })) as never;
});

after(async () => {
  await app.close();
});

function login(password: string) {
  return app.inject({
    method: "POST",
    url: "/api/v1/auth/login",
    payload: { email: "inactive@example.com", password },
  });
}

describe("Login with a deactivated account", () => {
  it("should not reveal the status when the password is wrong", async () => {
    const response = await login("wrong-password");

    assert.equal(response.statusCode, 401);
    assert.equal(response.json().error.code, "INVALID_CREDENTIALS");
  });

  it("should return 403 when the password is correct", async () => {
    const response = await login("correct-password");

    assert.equal(response.statusCode, 403);
    assert.equal(response.json().error.code, "ACCOUNT_DISABLED");
  });
});
