import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const users = async () => {
  const existing = await prisma.user.findFirst({ where: { role: 'admin' } });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: 'Administrator',
        email: 'admin@localhost.com',
        role: 'admin',
      },
    });
    console.log('Admin user created.')
  }
};

const seed = async () => {
  await users();
};

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
