import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const users = async () => {
  await prisma.user.upsert({
    where: { email: 'admin@localhost.com' },
    update: {},
    create: {
      name: 'Administrator',
      role: 'admin',
    },
  });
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
