import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const courseSetupSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Course title is required.")
    .max(255, "Course title must be at most 255 characters."),
  slug: z
    .string()
    .trim()
    .max(255, "Slug must be at most 255 characters.")
    .refine((val) => val === "" || slugPattern.test(val), {
      message:
        "Slug may only contain lowercase letters, numbers, and hyphens, and must not start or end with a hyphen.",
    }),
  description: z.string(),
  outline: z.string(),
  duration: z
    .string()
    .trim()
    .max(100, "Duration must be at most 100 characters."),
  price: z
    .string()
    .trim()
    .refine((val) => val === "" || /^\d+$/.test(val), {
      message: "Price must be a whole number (no decimals).",
    }),
  repo: z
    .string()
    .trim()
    .max(255, "Repository URL must be at most 255 characters."),
  active: z.boolean(),
  courseId: z.number().optional(),
});

export type CourseSetupFormValues = z.infer<typeof courseSetupSchema>;
