import { notFound } from 'next/navigation';
import CoursesViewer from './components/CoursesViewer';
import {
  courseExistsInStorage,
  getCourseMarkdownFiles,
  listSyncedCourseSlugs,
} from '@/lib/course-storage';

interface PageProps {
  params: Promise<{ courseId: string }>;
}

export default async function CoursePage({ params }: PageProps) {
  const { courseId } = await params;

  if (!(await courseExistsInStorage(courseId))) {
    notFound();
  }

  const markdownFiles = await getCourseMarkdownFiles(courseId);

  return (
    <div className="min-h-screen">
      <CoursesViewer files={markdownFiles} courseId={courseId} />
    </div>
  );
}

export async function generateStaticParams() {
  try {
    const courseIds = await listSyncedCourseSlugs();
    return courseIds.map((courseId) => ({ courseId }));
  } catch {
    return [];
  }
}
