import type { FastifyReply, FastifyRequest } from "fastify";

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await request.jwtVerify();

    const user = await request.server.prisma.user.findUnique({
      where: {
        id: request.user.sub,
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return reply.status(401).send({
        success: false,
        error: {
          code: "ACCOUNT_DISABLED",
          message: "Your account is inactive or no longer exists",
        },
      });
    }
  } catch {
    return reply.status(401).send({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
      },
    });
  }
}

export function authorizeRoles(...roles: ("PATIENT" | "DOCTOR" | "ADMIN")[]) {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    const userRole = request.user.role;

    if (!roles.includes(userRole)) {
      return reply.status(403).send({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "You do not have permission to access this resource",
        },
      });
    }
  };
}

export async function authorizeSelfOrAdmin(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const params = request.params as { userId?: string };
  const requestedUserId = params.userId;
  const authenticatedUserId = request.user.sub;
  const role = request.user.role;

  if (role === "ADMIN") {
    return;
  }

  if (!requestedUserId || requestedUserId !== authenticatedUserId) {
    return reply.status(403).send({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "You cannot access another user's resource",
      },
    });
  }
}
