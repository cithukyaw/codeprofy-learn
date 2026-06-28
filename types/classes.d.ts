import {CLASS_TYPE} from "@/lib/constants";

export type ClassFormState = {
  errors?: Record<string, string[]>;
  message?: string;
};

export type CourseOption = {
  id: number;
  title: string;
};

/** Keys: `${courseId}:${type}` (e.g. `3:online`). */
export type NextBatchByCourseAndType = Record<string, number>;

export type ClassData = {
  id: number;
  courseId: number;
  type: string;
  batch: number;
  code: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  weekdays: number[];
  timeStart: string | null;
  timeEnd: string | null;
  price: string;
  discount_price: string;
  live_link: string | null;
  active: boolean;
};

export type ClassSetupFormProps = {
  courses: CourseOption[];
  nextBatchByCourseId?: NextBatchByCourseAndType;
  classData?: ClassData;
  action: (state: ClassFormState, formData: FormData) => Promise<ClassFormState>;
};

export type ClassSetupPageProps = {
  params: Promise<{ classId: string }>;
};

export type ClassTypeKey = CLASS_TYPE.ONLINE | CLASS_TYPE.OFFLINE;
