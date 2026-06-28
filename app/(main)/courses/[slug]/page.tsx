import Link from "next/link";
import {notFound} from "next/navigation";
import EnrollButton from "./components/EnrollButton";
import {formatDate, formatPrice, formatTimeRange} from "@/lib/formatter.utils";
import ClassPrice from "@/app/components/ClassPrice";
import {getClassType} from "@/lib/utils";
import {getWeekdays} from "@/lib/datetime.utils";
import CalendarIcon from "@/app/components/icons/CalendarIcon";
import ClockIcon from "@/app/components/icons/ClockIcon";
import DollarIcon from "@/app/components/icons/DollarIcon";
import LeftArrowIcon from "@/app/components/icons/LeftArrowIcon";
import {Metadata} from "next";
import ComputerIcon from "@/app/components/icons/ComputerIcon";
import { APP_NAME } from "@/lib/constants";
import { auth } from "@/lib/auth";
import { getStudentEnrolledClassIds } from "@/services/admissions.service";
import { getCourseMetaBySlug, getCourseBySlug } from "@/services/courses.service";
import type { CourseDetailPageProps } from "@/types/courses";

export async function generateMetadata({ params }: CourseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const courseMeta = await getCourseMetaBySlug(slug);

  if (!courseMeta) {
    return {
      title: `Course Not Found - ${APP_NAME}`,
      description: "The requested course could not be found.",
    };
  }

  return {
    title: `${courseMeta.title} - ${APP_NAME}`,
    description: courseMeta.description || `Learn ${courseMeta.title} at ${APP_NAME}.`,
  };
}

function displayClassDate(date: Date | string) {
  return (
    <div className="flex items-start gap-3">
      <CalendarIcon />
      <div>
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
          Start Date
        </p>
        <p className="text-slate-300">
          {formatDate(date)}
        </p>
      </div>
    </div>
  )
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const session = await auth();
  const classIds = course.classes.map((c) => c.id);
  const enrolledClassIds = new Set(
    session?.user?.studentId
      ? await getStudentEnrolledClassIds(session.user.studentId, classIds)
      : [],
  );

  return (
    <>
      {/* ── Hero Section ── */}
      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="text-slate-400 hover:text-teal-400 transition-colors duration-150"
          >
            Home
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-slate-300">{course.title}</span>
        </div>

        {/* Hero Content */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-400 mb-6">
            Course Details
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight text-white mb-4">
            {course.title}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 mb-8">
            {course.duration && (
              <div className="flex items-center gap-2">
                <ClockIcon />
                <span className="text-slate-300 font-medium">{course.duration}</span>
              </div>
            )}

            {course.price && (
              <div className="flex items-center gap-2">
                <DollarIcon />
                <span className="text-slate-300 font-medium">{formatPrice(course.price)}</span>
              </div>
            )}
          </div>

          {course.description && (
            <p className="text-lg leading-relaxed text-slate-400 max-w-3xl">
              {course.description}
            </p>
          )}
        </div>

        {/* Enroll Button */}
        <div className="flex flex-col sm:flex-row gap-4">
          <EnrollButton
            courseId={course.id}
            classId={
              course.classes.length === 1 ? course.classes[0].id : undefined
            }
            availableClasses={course.classes.length}
            isEnrolled={
              course.classes.length === 1
                ? enrolledClassIds.has(course.classes[0].id)
                : false
            }
          />
          <Link
            href="/#courses"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-6 py-3 text-sm font-medium text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/5"
          >
            <LeftArrowIcon />
            Back to Courses
          </Link>
        </div>
      </section>

      {/* ── Course Information ── */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Course Info Card */}
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 p-6 backdrop-blur-sm sticky top-24">
              <h3 className="text-lg font-semibold text-white mb-6">Course Info</h3>

              <div className="space-y-6">
                {/* Duration */}
                {course.duration && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                      Duration
                    </p>
                    <p className="text-slate-300 font-medium">{course.duration}</p>
                  </div>
                )}

                {/* Price */}
                {course.price && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                      Price
                    </p>
                    <p className="text-2xl font-bold text-teal-400">{formatPrice(course.price)}</p>
                  </div>
                )}

                {/* Available Classes */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                    Available Classes
                  </p>
                  <p className="text-slate-300 font-medium">
                    {course.classes.length} class{course.classes.length !== 1 ? "es" : ""}
                  </p>
                </div>
              </div>

              {/* Enroll Button in Sidebar */}
              { course.classes.length === 1 && (
                <>
                  {/* Divider */}
                  <div className="my-6 h-px bg-white/10" />
                  <EnrollButton
                    courseId={course.id}
                    classId={course.classes[0].id}
                    availableClasses={course.classes.length}
                    variant="full"
                    isEnrolled={enrolledClassIds.has(course.classes[0].id)}
                  />
                </>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Course Outline */}
            {course.outline && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold text-white mb-6">Course Outline</h2>
                <div className="rounded-2xl border border-white/10 bg-slate-800/40 p-8">
                  <div className="prose prose-invert max-w-none">
                    <div
                      dangerouslySetInnerHTML={{ __html: course.outline }}
                      className="text-slate-300 leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Available Classes Section */}
            {course.classes.length > 0 && (
              <div className="scroll-mt-24" id="available-classes">
                <h2 className="text-2xl font-bold text-white mb-6">Available Classes</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {course.classes.map((classItem) => (
                    <div
                      key={classItem.id}
                      className="rounded-2xl border border-white/10 bg-slate-800/40 p-6 hover:border-teal-500/40 transition-all duration-150"
                    >
                      <h3 className="text-lg font-semibold text-white mb-4">{classItem.name}</h3>

                      <div className="space-y-3 mb-6">
                        {classItem.startDate && displayClassDate(classItem.startDate)}
                        {classItem.endDate && displayClassDate(classItem.endDate)}

                        {classItem.timeStart && (
                          <div className="flex items-start gap-3">
                            <ClockIcon />
                            <div>
                              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                                Class Time
                              </p>
                              <p className="text-slate-300">
                                {formatTimeRange(classItem.timeStart, classItem.timeEnd)}
                                <span className="text-slate-400 pl-2">({getWeekdays(classItem.weekdays)})</span>
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-start gap-3">
                          <ComputerIcon />
                          <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                              Class Type
                            </p>
                            <p className="text-slate-300 font-medium">
                              {getClassType(classItem.type)}
                            </p>
                          </div>
                        </div>

                        {classItem.price && (
                          <div className="flex items-start gap-3">
                            <DollarIcon/>
                            <div>
                              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">
                                Price
                              </p>
                              <p className="text-slate-300 font-medium">
                              <ClassPrice
                                price={classItem.price}
                                discountPrice={classItem.discountPrice}
                                className="text-slate-300 font-medium"
                                originalClassName="line-through text-slate-500"
                              />
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {classItem.active ? (
                        <EnrollButton
                          classId={classItem.id}
                          availableClasses={1}
                          caption="Enroll For This Class"
                          variant="full"
                          isEnrolled={enrolledClassIds.has(classItem.id)}
                        />
                      ) : (
                        <button
                          disabled
                          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-slate-700/50 px-6 py-3 text-sm font-semibold text-slate-400 cursor-not-allowed"
                        >
                          Coming Soon
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
