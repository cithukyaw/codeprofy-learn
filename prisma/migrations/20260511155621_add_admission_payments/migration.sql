/*
  Warnings:

  - You are about to drop the column `paid_at` on the `admissions` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'completed', 'refunded', 'cancelled');

-- AlterTable
ALTER TABLE "admissions" DROP COLUMN "paid_at",
ADD COLUMN     "payment_request" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "payments" (
    "id" SERIAL NOT NULL,
    "admission_id" INTEGER,
    "amount" BIGINT NOT NULL,
    "method" VARCHAR(50) NOT NULL,
    "receipt" VARCHAR(255),
    "status" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "remarks" TEXT,
    "admin_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_admission_id_fkey" FOREIGN KEY ("admission_id") REFERENCES "admissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
