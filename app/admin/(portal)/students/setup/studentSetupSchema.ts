import { z } from "zod";

export const studentSetupSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Student code is required.")
    .length(6, "Student code must be exactly 6 characters.")
    .regex(/^[A-Z0-9]+$/, "Student code can contain only letters and numbers."),
  name: z
    .string()
    .trim()
    .min(1, "Student name is required.")
    .max(100, "Student name must be at most 100 characters."),
  phone: z
    .string()
    .trim()
    .max(100, "Phone must be at most 100 characters.")
    .optional()
    .or(z.literal("")),
  active: z.boolean(),
  studentId: z.number(),
});

export type StudentSetupFormValues = z.infer<typeof studentSetupSchema>;
