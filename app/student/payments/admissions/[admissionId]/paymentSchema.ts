import { z } from "zod";

export const paymentSchema = z.object({
  admissionId: z.number(),
  method: z.string().min(1, "Payment method is required."),
  receipt: z.instanceof(File).optional(),
  remarks: z.string().optional(),
}).refine((data) => {
  if (data.method !== "cash" && (!data.receipt || data.receipt.size === 0)) {
    return false;
  }
  return true;
}, { message: "Receipt is required for non-cash payments.", path: ["receipt"] });

export type PaymentFormValues = z.infer<typeof paymentSchema>;
