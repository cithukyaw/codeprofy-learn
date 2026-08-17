import { z } from "zod";
import { PAYMENT_STATUS } from "@/lib/constants";

const allowedStatuses = [PAYMENT_STATUS.PENDING, PAYMENT_STATUS.COMPLETED, PAYMENT_STATUS.REFUNDED, PAYMENT_STATUS.CANCELLED] as const;

export const paymentReviewSchema = z.object({
  paymentId: z.number(),
  status: z.enum(allowedStatuses, { message: "Status is required." }),
  admin_notes: z.string().optional(),
});

export type PaymentReviewFormValues = z.infer<typeof paymentReviewSchema>;
