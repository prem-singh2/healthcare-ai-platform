// Gives an existing account the ADMIN role. Register through the app first.
//   npm run make-admin -w @healthcare/api -- you@example.com
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";

dotenv.config({
  path: fileURLToPath(new URL("../../../../.env", import.meta.url)),
});

const email = process.argv[2]?.trim().toLowerCase();
const connectionString = process.env.DATABASE_URL;

if (!email || !connectionString) {
  console.error("Usage: make-admin <email>  (DATABASE_URL must be set)");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const { count } = await prisma.user.updateMany({
  where: { email },
  data: { role: "ADMIN" },
});

await prisma.$disconnect();

if (count === 0) {
  console.error(`No account found for ${email}`);
  process.exit(1);
}

console.log(`${email} is now an admin. Sign in again to use the new role.`);
