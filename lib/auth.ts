import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import authConfig from "@/lib/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  ...authConfig,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.email) {
        const existingStudent = await prisma.student.findUnique({
          where: { email: user.email },
        });

        if (!existingStudent) {
          await prisma.student.create({
            data: {
              userId: user.id,
              code: Math.floor(100000 + Math.random() * 900000).toString(),
              name: user.name,
              email: user.email,
            },
          });
        }
      }
      return true;
    },
  },
});
