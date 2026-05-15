export type CourseFormState = {
  errors?: Record<string, string[]>;
  message?: string;
};

export type CourseSyncState = {
  message?: string;
  error?: string;
};

export type CourseData = {
  id: number;
  title: string;
  slug: string | null;
  description: string | null;
  outline: string | null;
  duration: string | null;
  price: string | null;
  repo: string | null;
  active: boolean;
};

export type CourseSetupFormProps = {
  courseData?: CourseData;
  action: (state: CourseFormState, formData: FormData) => Promise<CourseFormState>;
};

export type QuillEditorProps = {
  value: string;
  onChange: (html: string) => void;
  hasError?: boolean;
};

export type CourseSetupPageProps = {
  params: Promise<{ courseId: string }>;
};

export type CourseDetailPageProps = {
  params: Promise<{ slug: string }>;
};
