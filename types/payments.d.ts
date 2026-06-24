import type { PAYMENT_STATUS } from "@/lib/constants";
import type {PaymentStatus} from "@/generated/prisma/enums";

export type PaymentFormState = {
  error?: string;
};

export type PaymentStatusFilter = PAYMENT_STATUS;

export type PaymentsPageProps = {
  searchParams: Promise<{ status?: string }>;
};

export type PaymentDetailPageProps = {
  params: Promise<{ paymentId: string }>;
};

export type CreatePaymentData = {
  admissionId: number;
  amount: bigint;
  method: string;
  receipt: string | null;
  status: PaymentStatus;
  remarks: string | null;
};

export type PaymentReviewFormProps = {
  paymentId: number;
  defaultStatus: string;
  defaultAdminNotes: string | null;
};
