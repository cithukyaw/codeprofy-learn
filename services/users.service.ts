import prisma from "@/lib/prisma";

export async function findAdminByEmail(email: string) {
  return prisma.user.findFirst({
    where: { email, role: "admin", deletedAt: null },
    select: { id: true, name: true, email: true, role: true, password: true },
  });
}
