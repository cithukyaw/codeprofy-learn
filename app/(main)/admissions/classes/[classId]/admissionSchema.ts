import { z } from "zod";

export const admissionSchema = z.object({
  classId: z.number(),
  fullName: z.string().trim().min(1, "Full name is required."),
  phone: z.string().trim().min(1, "Phone number is required."),
});

export type AdmissionFormValues = z.infer<typeof admissionSchema>;
