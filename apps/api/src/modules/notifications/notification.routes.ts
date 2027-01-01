import type { FastifyPluginAsync } from "fastify";
import { authenticate } from "../auth/auth.middleware.js";

// Everything is scoped to the user in the verified token.
const notificationRoutes: FastifyPluginAsync = async (app) => {
  app.get("/me", { preHandler: authenticate }, async (request) => {
    const userId = request.user.sub;

    const [notifications, unreadCount] = await Promise.all([
      app.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, message: true, readAt: true, createdAt: true },
      }),
      app.prisma.notification.count({ where: { userId, readAt: null } }),
    ]);

    return { success: true, data: { notifications, unreadCount } };
  });

  app.post("/me/read", { preHandler: authenticate }, async (request) => {
    await app.prisma.notification.updateMany({
      where: { userId: request.user.sub, readAt: null },
      data: { readAt: new Date() },
    });

    return { success: true, data: null };
  });
};

export default notificationRoutes;
