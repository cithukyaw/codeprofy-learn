import {z} from "zod";
import {CLASS_TYPE} from "@/lib/constants";

const allowedTypes = [CLASS_TYPE.ONLINE, CLASS_TYPE.OFFLINE] as const;

export const classSetupSchema = z.object({
  courseId: z.number().positive("Please select a course."),
  type: z.enum(allowedTypes, {message: "Please select a class type."}),
  batch: z.number().int().positive("Batch must be a positive whole number."),
  code: z.string().trim().min(1, "Class code is required.").max(25, "Class code must be at most 25 characters."),
  name: z.string().trim().min(1, "Class name is required.").max(255, "Class name must be at most 255 characters."),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  weekdays: z.array(z.number()).optional(),
  timeStart: z.string().optional(),
  timeEnd: z.string().optional(),
  price: z.string().trim().min(1, "Price is required.").refine((val) => /^\d+$/.test(val), "Price must be a whole number (no decimals)."),
  discount_price: z.string().optional(),
  live_link: z.string().optional(),
  active: z.boolean(),
  classId: z.number().optional(),
}).refine((data) => {
  if (data.startDate && data.endDate && new Date(data.startDate) > new Date(data.endDate)) {
    return false;
  }
  return true;
}, {message: "End date must be on or after the start date.", path: ["endDate"]})
.refine((data) => {
  const discount = (data.discount_price ?? "").trim();
  if (!discount) return true;
  return /^\d+$/.test(discount);
}, {message: "Discount price must be a whole number (no decimals).", path: ["discount_price"]})
.refine((data) => {
  const discount = (data.discount_price ?? "").trim();
  if (!discount || !/^\d+$/.test(discount) || !/^\d+$/.test(data.price)) return true;
  return BigInt(discount) < BigInt(data.price);
}, {message: "Discount price must be less than the regular price.", path: ["discount_price"]});

export type ClassSetupFormValues = z.infer<typeof classSetupSchema>;
