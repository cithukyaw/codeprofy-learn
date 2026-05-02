import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

/**
 * Auth configuration shared between middleware (Edge) and server (Node.js).
 * This file must NOT import Prisma or any Node.js-only modules,
 * since it's used in the Edge Runtime middleware.
 */
export default {
  providers: [
    Google({
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          full_name: profile.name,
          email: profile.email,
          image: profile.picture,
        }
      }
    })
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
} satisfies NextAuthConfig;
