import prisma from "@/lib/prisma";
import { courseTypeBatchKey } from "@/lib/class-naming";
import type { NextBatchByCourseAndType } from "@/types/classes";

export async function getNextBatchByCourseId(): Promise<NextBatchByCourseAndType> {
  const rows = await prisma.class.groupBy({
    by: ["courseId", "type"],
    where: { deletedAt: null },
    _max: { batch: true },
  });

  const next: NextBatchByCourseAndType = {};
  for (const row of rows) {
    next[courseTypeBatchKey(row.courseId, row.type)] =
      (row._max.batch ?? 0) + 1;
  }
  return next;
}
