import { notFound, redirect } from 'next/navigation';
import CoursesViewer from './components/CoursesViewer';
import { auth } from '@/lib/auth';
import { adminAuth } from '@/lib/admin-auth';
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

const Viewer = async (courseId: string) => {
  const markdownFiles = await getCourseMarkdownFiles(courseId);

  return (
    <div className="min-h-screen">
      <CoursesViewer files={markdownFiles} courseId={courseId} />
    </div>
  )
}

export default async function CoursePage({ params }: PageProps) {
  const { courseId } = await params;
  const adminSession = await adminAuth();

  // Bypass student auth if admin is logged in
  if (adminSession?.user) {
    if (!(await courseExistsInStorage(courseId))) {
      notFound();
    }

    return Viewer(courseId)
  }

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

  return Viewer(courseId)
}

export async function generateStaticParams() {
  try {
    const courseIds = await listSyncedCourseSlugs();
    return courseIds.map((courseId) => ({ courseId }));
  } catch {
    return [];
  }
}
