export type ClassFormState = {
  errors?: Record<string, string[]>;
  message?: string;
};

export type CourseOption = {
  id: number;
  title: string;
};

export type ClassData = {
  id: number;
  courseId: number;
  type: string;
  code: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  weekdays: number[];
  timeStart: string | null;
  timeEnd: string | null;
  price: string;
  live_link: string | null;
  active: boolean;
};

export type ClassSetupFormProps = {
  courses: CourseOption[];
  classData?: ClassData;
  action: (state: ClassFormState, formData: FormData) => Promise<ClassFormState>;
};

export type ClassSetupPageProps = {
  params: Promise<{ classId: string }>;
};
