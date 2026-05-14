/**
 * update-admin-credentials.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Updates the email and/or password of the first admin user in the database
 * (the user with role = "admin" and the earliest createdAt).
 *
 * Usage:
 *   bun scripts/update-admin-credentials.ts --email admin@example.com --password "MySecret123!"
 *
 * Both flags are optional; supply only the ones you want to change.
 * The password is bcrypt-hashed (cost factor 12) before being stored.
 */

import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import bcrypt from "bcryptjs";

// ── Parse CLI arguments ──────────────────────────────────────────────────────
function parseArgs(): { email?: string; password?: string } {
  const args = process.argv.slice(2);
  const result: { email?: string; password?: string } = {};

  // Check environment variables first
  if (process.env.ADMIN_EMAIL) result.email = process.env.ADMIN_EMAIL;
  if (process.env.ADMIN_PASSWORD) result.password = process.env.ADMIN_PASSWORD;

  // CLI arguments override environment variables
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--email" && args[i + 1]) result.email = args[++i];
    if (args[i] === "--password" && args[i + 1]) result.password = args[++i];
  }

  return result;
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const { email, password } = parseArgs();

  if (!email && !password) {
    console.error(
      "Error: provide at least one of --email <email> or --password <password>"
    );
    process.exit(1);
  }

  const pool    = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma  = new PrismaClient({ adapter });

  try {
    // Find the first admin user (users.id = 1 conceptually = earliest admin)
    const adminUser = await prisma.user.findFirst({
      where:   { role: "admin", deletedAt: null },
      orderBy: { createdAt: "asc" },
      select:  { id: true, email: true, name: true },
    });

    if (!adminUser) {
      console.error(
        "No admin user found. Run `bun seed` first to create the initial admin account."
      );
      process.exit(1);
    }

    console.log(`Found admin user: ${adminUser.name ?? "(no name)"} <${adminUser.email ?? "no email"}> (id: ${adminUser.id})`);

    // Build the update payload
    const updateData: { email?: string; password?: string } = {};

    if (email) {
      updateData.email = email;
      console.log(`  → Setting email:    ${email}`);
    }

    if (password) {
      const SALT_ROUNDS = 12;
      updateData.password = await bcrypt.hash(password, SALT_ROUNDS);
      console.log(`  → Setting password: [hashed with bcrypt, cost=${SALT_ROUNDS}]`);
    }

    await prisma.user.update({
      where: { id: adminUser.id },
      data:  updateData,
    });

    console.log("\nAdmin credentials updated successfully.");
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
