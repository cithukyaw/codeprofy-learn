import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;

      // ── Student auth fields ────────────────────────────────────────────────
      studentId?:   number;
      studentName?: string | null;
      studentCode?: string | null;

      // ── Admin auth fields ─────────────────────────────────────────────────
      /** Present only in admin sessions; value is always "admin". */
      role?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    /** Explicit user id (used in admin JWT; student JWT uses `sub`). */
    id?: string;

    // ── Student auth fields ────────────────────────────────────────────────
    studentId?:   number;
    studentName?: string;
    studentCode?: string;

    // ── Admin auth fields ─────────────────────────────────────────────────
    role?: string;
  }
}
