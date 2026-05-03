import prisma from "@/lib/prisma";

interface ClassData {
  courseId: number;
  type: "online" | "offline";
  code: string;
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  weekdays?: string;
  timeStart?: string;
  timeEnd?: string;
  price: bigint;
}

function parseTimeOnly(hhmm: string): Date {
  const normalized = /^\d{2}:\d{2}$/.test(hhmm) ? `${hhmm}:00` : hhmm;
  return new Date(`1970-01-01T${normalized}`);
}

async function generateClasses() {
  try {
    const courses = await prisma.course.findMany({
      where: {
        active: true,
        deletedAt: null,
      },
      orderBy: { id: "asc" },
    });

    console.log(`Found ${courses.length} active courses`);

    const classConfigs: Record<number, ClassData[]> = {
      1: [
        {
          courseId: 1,
          type: "online",
          code: "WDC-S1",
          name: "Web Development Starter (Online)",
          description: "Online class for web development starter course",
          startDate: new Date("2026-06-01"),
          weekdays: "Thu, Fri",
          timeStart: "18:30",
          timeEnd: "20:30",
          price: BigInt(2_500_000),
        },
      ],
      2: [
        {
          courseId: 3,
          type: "online",
          code: "WDC-N1",
          name: "Web Development Next (Online)",
          description: "Online class for web development next course",
          startDate: new Date("2026-06-01"),
          weekdays: "Sat, Sun",
          timeStart: "09:00",
          timeEnd: "11:00",
          price: BigInt(3_500_000),
        },
        {
          courseId: 3,
          type: "offline",
          code: "WDC-N01",
          name: "Web Development Next (In-person)",
          description: "In-person class for web development next course",
          startDate: new Date("2026-06-01"),
          weekdays: "Mon, Wed, Fri",
          timeStart: "18:00",
          timeEnd: "20:00",
          price: BigInt(4_000_000),
        },
      ],
    };

    let createdCount = 0;

    for (const course of courses) {
      const classes = classConfigs[course.id];

      if (!classes) {
        console.log(`Skipping course ${course.id}: ${course.title} (no classes configured)`);
        continue;
      }

      for (const classData of classes) {
        const existing = await prisma.class.findFirst({
          where: {
            courseId: classData.courseId,
            name: classData.name,
            deletedAt: null,
          },
        });

        if (existing) {
          console.log(`Class already exists: ${classData.name}`);
          continue;
        }

        const created = await prisma.class.create({
          data: {
            courseId: classData.courseId,
            type: classData.type,
            code: classData.code,
            name: classData.name,
            description: classData.description,
            startDate: classData.startDate,
            endDate: classData.endDate,
            weekdays: classData.weekdays,
            timeStart: classData.timeStart ? parseTimeOnly(classData.timeStart) : null,
            timeEnd: classData.timeEnd ? parseTimeOnly(classData.timeEnd) : null,
            price: classData.price,
          },
        });

        console.log(`Created class: ${created.name} (ID: ${created.id})`);
        createdCount++;
      }
    }

    console.log(`\nDone! Created ${createdCount} classes.`);
  } finally {
    await prisma.$disconnect();
  }
}

generateClasses().catch(console.error);
