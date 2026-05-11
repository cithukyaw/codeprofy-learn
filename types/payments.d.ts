import type { PAYMENT_STATUS } from "@/lib/constants";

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
