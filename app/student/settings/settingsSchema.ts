import { z } from "zod";

export const settingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .max(100, "Name must be at most 100 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Phone is required.")
    .max(100, "Phone must be at most 100 characters."),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
