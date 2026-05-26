import { notFound, redirect } from 'next/navigation';
import CoursesViewer from './components/CoursesViewer';
import { auth } from '@/lib/auth';
import {
  courseExistsInStorage,
  getCourseMarkdownFiles,
  listSyncedCourseSlugs,
} from '@/lib/course-storage';
import { hasApprovedCourseAccess } from '@/lib/student-courses';

interface PageProps {
  params: Promise<{ courseId: string }>;
}

export const dynamic = 'force-dynamic';

export default async function CoursePage({ params }: PageProps) {
  const { courseId } = await params;
  const session = await auth();

  if (!session?.user?.studentId) {
    redirect(`/login?callbackUrl=/viewer/courses/${courseId}`);
  }

  if (!(await hasApprovedCourseAccess(session.user.studentId, courseId))) {
    notFound();
  }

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
