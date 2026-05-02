-- CreateEnum
CREATE TYPE "Role" AS ENUM ('admin', 'student');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "full_name" VARCHAR(100),
ADD COLUMN     "phone" VARCHAR(100),
ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'student';
