import { z } from "zod";
import { ADMISSION_STATUS } from "@/lib/constants";

const allowedStatuses = [ADMISSION_STATUS.PENDING, ADMISSION_STATUS.APPROVED, ADMISSION_STATUS.CANCELLED] as const;

export const admissionReviewSchema = z.object({
  admissionId: z.number(),
  status: z.enum(allowedStatuses, { message: "Status is required." }),
  remarks: z.string().optional(),
});

export type AdmissionReviewFormValues = z.infer<typeof admissionReviewSchema>;
