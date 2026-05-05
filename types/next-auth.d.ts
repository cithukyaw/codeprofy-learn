import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      studentId?: number;
      studentName?: string | null;
      studentCode?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    studentId?: number;
    studentName?: string;
    studentCode?: string;
  }
}
