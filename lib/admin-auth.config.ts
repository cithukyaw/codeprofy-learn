import Credentials from "next-auth/providers/credentials";
import type { NextAuthConfig } from "next-auth";
import {ADMIN_PATH} from "@/lib/constants";

/**
 * Admin auth configuration shared between middleware (Edge) and server (Node.js).
 * This file must NOT import Prisma, bcrypt, or any Node.js-only modules,
 * since it is also used in the Edge Runtime middleware.
 *
 * The `authorize` callback here is an intentional no-op stub for Edge compat.
 * Actual credential validation (Prisma + bcrypt) lives in lib/admin-auth.ts.
 *
 * Session cookie behaviour:
 *   The cookie options below omit `maxAge` so the browser treats it as a
 *   session cookie — it will be cleared when the browser is closed.
 */
const adminAuthConfig = {
  /**
   * Use a dedicated secret so admin JWTs are signed with a different key than
   * student JWTs — a compromised student token can't be replayed as admin.
   * Falls back to AUTH_SECRET if ADMIN_AUTH_SECRET is not set.
   */
  secret: process.env.ADMIN_AUTH_SECRET ?? process.env.AUTH_SECRET,
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
      },
      // Stub: real validation is in lib/admin-auth.ts
      authorize: async () => null,
    }),
  ],

  pages: {
    signIn: `/${ADMIN_PATH}login`,
  },

  session: {
    strategy: "jwt" as const,
    // maxAge is intentionally omitted so NextAuth does not add a Max-Age /
    // Expires attribute to the cookie → becomes a true session cookie that
    // the browser discards on close.
  },

  cookies: {
    sessionToken: {
      // Separate cookie name keeps admin and student sessions isolated.
      name: "admin-session-token",
      options: {
        httpOnly: true,
        sameSite: "lax" as const,
        path: "/",
        secure: process.env.NODE_ENV === "production",
        // No maxAge → session cookie (expires when browser closes)
      },
    },
  },
} satisfies NextAuthConfig;

export default adminAuthConfig;
