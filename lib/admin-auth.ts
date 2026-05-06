import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import adminAuthConfig from "@/lib/admin-auth.config";

export class InvalidCredentialsError extends AuthError {
  code = "invalid_credentials";
  constructor(message = "Invalid email or password.") {
    super(message);
  }
}

export const {
  handlers: adminHandlers,
  auth:     adminAuth,
  signIn:   adminSignIn,
  signOut:  adminSignOut,
} = NextAuth({
  ...adminAuthConfig,

  // Override providers with the full server-side implementation that has
  // real Prisma + bcrypt credential validation.
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email    = credentials?.email    as string | undefined;
        const password = credentials?.password as string | undefined;

        if (!email || !password) return null;

        const user = await prisma.user.findFirst({
          where: {
            email,
            role:      "admin",
            deletedAt: null,
          },
          select: {
            id:       true,
            name:     true,
            email:    true,
            role:     true,
            password: true,
          },
        });

        if (!user?.password) throw new InvalidCredentialsError();

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) throw new InvalidCredentialsError();

        return {
          id:    user.id,
          name:  user.name,
          email: user.email,
          role:  user.role,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // Persisted on first sign-in
        token.id   = user.id;
        token.role = (user as { role?: string }).role ?? "admin";
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id   = (token.id  ?? token.sub) as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
});
