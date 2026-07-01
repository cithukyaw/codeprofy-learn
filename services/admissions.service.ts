import prisma from "@/lib/prisma";
import { ADMISSION_STATUS } from "@/lib/constants";
import type { AdmissionStatus } from "@/generated/prisma/enums";

export async function getAdmissions(status: AdmissionStatus) {
  return prisma.admission.findMany({
    where: {
      deletedAt: null,
      ...(status === ADMISSION_STATUS.ALL.toString() ? {} : { status }),
    },
    orderBy: { registeredAt: "desc" },
    select: {
      id: true,
      code: true,
      status: true,
      paymentRequest: true,
      registeredAt: true,
      student: {
        select: { code: true, name: true, email: true, phone: true },
      },
      class: {
        select: {
          code: true, name: true,
          course: { select: { title: true } },
        },
      },
    },
  });
}

export async function getAdmissionMeta(admissionId: number) {
  return prisma.admission.findFirst({
    where: { id: admissionId, deletedAt: null },
    select: {
      student: { select: { name: true } },
      class: { select: { course: { select: { title: true } } } },
    },
  });
}

export async function getAdmissionById(admissionId: number) {
  return prisma.admission.findFirst({
    where: { id: admissionId, deletedAt: null },
    include: {
      student: true,
      class: { include: { course: true } },
    },
  });
}

export async function updateAdmission(admissionId: number, status: AdmissionStatus, remarks: string | null) {
  return prisma.admission.update({
    where: { id: admissionId },
    data: { status, remarks: remarks || null },
  });
}

export async function requestPaymentForAdmission(admissionId: number) {
  return prisma.admission.update({
    where: { id: admissionId },
    data: { paymentRequest: true },
  });
}

export async function getStudentClassAdmission(studentId: number, classId: number) {
  return prisma.admission.findFirst({
    where: { studentId, classId, deletedAt: null },
  });
}

export async function getStudentEnrolledClassIds(studentId: number, classIds: number[]) {
  if (classIds.length === 0) return [];

  const admissions = await prisma.admission.findMany({
    where: {
      studentId,
      classId: { in: classIds },
      deletedAt: null,
    },
    select: { classId: true },
  });

  return admissions.map((a) => a.classId);
}

export async function getPaymentRequiredAdmissions(studentId: number) {
  return prisma.admission.findMany({
    where: {
      studentId,
      deletedAt: null,
      paymentRequest: true,
      class: {
        active: true,
        deletedAt: null,
        course: { active: true, deletedAt: null },
      },
    },
    orderBy: { registeredAt: "desc" },
    select: {
      id: true,
      registeredAt: true,
      class: {
        select: {
          id: true, name: true, price: true, discountPrice: true,
          course: { select: { title: true, slug: true } },
        },
      },
    },
  });
}

export async function getApprovedAdmissions(studentId: number) {
  return prisma.admission.findMany({
    where: {
      studentId,
      deletedAt: null,
      status: ADMISSION_STATUS.APPROVED,
    },
    select: {
      id: true,
      class: {
        select: {
          id: true, name: true, startDate: true, endDate: true,
          weekdays: true, timeStart: true, timeEnd: true,
          course: { select: { title: true, slug: true } },
        },
      },
    },
  });
}

export async function getAdmissionForPayment(admissionId: number, studentId: number) {
  return prisma.admission.findFirst({
    where: {
      id: admissionId,
      studentId,
      paymentRequest: true,
      deletedAt: null,
    },
    select: {
      id: true,
      registeredAt: true,
      class: {
        select: {
          name: true, price: true, discountPrice: true, type: true,
          startDate: true, endDate: true, weekdays: true,
          timeStart: true, timeEnd: true,
          course: { select: { title: true } },
        },
      },
    },
  });
}

export async function getAdmissionForPaymentValidation(admissionId: number, studentId: number) {
  return prisma.admission.findFirst({
    where: {
      id: admissionId,
      studentId,
      deletedAt: null,
      paymentRequest: true,
    },
    select: {
      id: true,
      code: true,
      student: { select: { name: true, email: true, phone: true } },
      class: {
        select: {
          code: true, name: true, price: true, discountPrice: true,
          course: { select: { title: true } },
        },
      },
    },
  });
}

export async function clearPaymentRequest(admissionId: number) {
  return prisma.admission.update({
    where: { id: admissionId },
    data: { paymentRequest: false },
  });
}

export async function createAdmission(studentId: number, classId: number, code: string) {
  return prisma.admission.create({
    data: { studentId, classId, code, paymentRequest: true },
  });
}

export async function checkApprovedCourseAccess(studentId: number, courseSlug: string) {
  const admission = await prisma.admission.findFirst({
    where: {
      studentId,
      deletedAt: null,
      status: ADMISSION_STATUS.APPROVED,
      class: {
        active: true,
        deletedAt: null,
        course: { slug: courseSlug, active: true, deletedAt: null },
      },
    },
    select: { id: true },
  });
  return admission !== null;
}

export async function getStudentAdmissions(studentId: number) {
  return prisma.admission.findMany({
    where: {
      studentId,
      deletedAt: null,
      status: { in: [ADMISSION_STATUS.PENDING, ADMISSION_STATUS.APPROVED] },
      class: {
        active: true,
        deletedAt: null,
        course: { active: true, deletedAt: null },
      },
    },
    orderBy: { registeredAt: "desc" },
    select: {
      id: true,
      status: true,
      class: {
        select: {
          id: true, name: true, weekdays: true, timeStart: true, timeEnd: true,
          course: { select: { title: true, slug: true, description: true } },
        },
      },
    },
  });
}

export async function getClassWithCourseForAdmissionPage(classId: number) {
  return prisma.class.findFirst({
    where: { id: classId, deletedAt: null },
    include: { course: true },
  });
}
