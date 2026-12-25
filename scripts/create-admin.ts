import { auth, prisma } from "./auth-bootstrap";
import { passwordSchema } from "../src/features/auth/schemas/password";
import { z } from "zod";

try {
  const email = z.email().parse(process.env.ADMIN_EMAIL?.trim().toLowerCase());
  // Read stdin, never CLI args / persistent environment.
  const password = passwordSchema.parse(
    (await new Response(Bun.stdin.stream()).text()).replace(/\r?\n$/, ""),
  );
  const users = await prisma.user.findMany({ select: { role: true } });
  if (
    users.some((user) =>
      user.role
        ?.split(",")
        .map((role) => role.trim())
        .includes("admin"),
    )
  ) {
    throw new Error("An administrator already exists; use the dashboard.");
  }
  await auth.api.createUser({
    body: { email, password, name: "STUDIO POLE", role: "admin" },
  });
  console.info("Initial administrator created. Enable email 2FA in dashboard.");
} finally {
  await prisma.$disconnect();
}
