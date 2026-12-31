import type { FastifyPluginAsync, FastifyRequest } from "fastify";
import { AppError } from "../../common/errors/app-error.js";
import { registerSchema, loginSchema } from "./auth.schema.js";
import { createAuthService } from "./auth.service.js";
import { authenticate, authorizeRoles } from "./auth.middleware.js";
const authRoutes: FastifyPluginAsync = async (app) => {
  const authService = createAuthService(app.prisma);

  app.post("/register", async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request data",
          details: parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
      });
    }

    const patient = await authService.register(parsed.data);

    return reply.status(201).send({
      success: true,
      message: "Registration successful",
      data: patient,
    });
  });

  // Keyed by email, not IP: the web app proxies every user from one address.
  const loginRateLimit = {
    max: 10,
    timeWindow: "1 minute",
    hook: "preHandler" as const,
    keyGenerator: (request: FastifyRequest) => {
      const email = (request.body as { email?: unknown } | null)?.email;

      return typeof email === "string"
        ? email.trim().toLowerCase()
        : request.ip;
    },
    errorResponseBuilder: () =>
      new AppError(
        429,
        "TOO_MANY_ATTEMPTS",
        "Too many login attempts. Please try again in a minute.",
      ),
  };

  app.post("/login", { config: { rateLimit: loginRateLimit } }, async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request data",
          details: parsed.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
      });
    }

    const user = await authService.login(parsed.data);

    // Generate JWT access token
    const accessToken = await reply.jwtSign(
      {
        role: user.role,
      },
      {
        sign: {
          sub: user.id,
          expiresIn: "15m",
        },
      },
    );

    return reply.status(200).send({
      success: true,
      message: "Login successful",
      data: {
        user,
        accessToken,
      },
    });
  });

  app.get(
    "/me",
    {
      preHandler: authenticate,
    },
    async (request, reply) => {
      return reply.status(200).send({
        success: true,
        data: {
          user: request.user,
        },
      });
    },
  );

  app.get(
    "/admin-check",
    {
      preHandler: [authenticate, authorizeRoles("ADMIN")],
    },
    async (request, reply) => {
      return reply.status(200).send({
        success: true,
        message: "Admin access granted",
        data: {
          user: request.user,
        },
      });
    },
  );
};

export default authRoutes;
