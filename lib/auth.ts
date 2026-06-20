import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import authConfig from "@/lib/auth.config";
import { findStudentByEmail, createStudent, updateStudent, findStudentByUserIdOrEmail, findStudentByUserId } from "@/services/students.service";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  ...authConfig,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.email && user.id) {
        const existingStudent = await findStudentByEmail(user.email);

        if (!existingStudent) {
          await createStudent({
            userId: user.id,
            code: Math.floor(100000 + Math.random() * 900000).toString(),
            name: user.name,
            email: user.email,
          });
        } else {
          await updateStudent(existingStudent.id, {
            userId: user.id,
            name: user.name ?? existingStudent.name,
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      const userId = user?.id ?? token.sub;
      if (!userId) return token;

      if (user) {
        const student = await findStudentByUserIdOrEmail(userId, user.email);
        if (student) {
          token.studentId = student.id;
          token.studentName = student.name;
          token.studentCode = student.code;
        }
      } else if (token.sub && token.studentId === undefined) {
        const student = await findStudentByUserId(token.sub);
        if (student) {
          token.studentId = student.id;
          token.studentName = student.name;
          token.studentCode = student.code;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        if (typeof token.studentId === "number") {
          session.user.studentId = token.studentId;
          session.user.studentName = typeof token.studentName === "string" ? token.studentName : null;
          session.user.studentCode = typeof token.studentCode === "string" ? token.studentCode : null;
        }
      }
      return session;
    },
  },
});
