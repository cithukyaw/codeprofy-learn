import prisma from "@/lib/prisma";
import {parseTimeOnly} from "@/lib/datetime.utils";
import {CLASS_TYPE} from "@/lib/constants";

interface ClassData {
  courseId: number;
  type: "online" | "offline";
  code: string;
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  weekdays?: number[];
  timeStart?: string;
  timeEnd?: string;
  price: bigint;
}

async function courses() {
  const list = [
    {
      title: 'Web Development Starter Course',
      slug: 'wdc-starter',
      description:
        'A beginner-friendly course that takes students from programming fundamentals to building complete web applications. Over 12 weeks, students progress from basic Python programming concepts to creating interactive web applications using HTML, CSS, JavaScript, and Bootstrap — no prior experience required.',
      outline: `<ul><li>Chapter 1: Programming Foundation with Python</li>
<li>Chapter 2: Web Basics with HTML, CSS & Bootstrap</li>
<li>Chapter 3: JavaScript ES6+ & jQuery</li>
<li>Chapter 4: Final Project</li></ul>`,
      duration: '3 months',
      price: 250000,
      repo: 'web-development-starter-course',
    },
    {
      title: 'Web Development Pro Course',
      slug: 'wdc-pro',
      description:
        'A comprehensive course for students with basic HTML, CSS, and JavaScript knowledge who want to master modern full-stack web development. Over 12 weeks, students build and deploy full-stack applications using PHP, Laravel, React.js, and Tailwind CSS, following industry-standard practices.',
      outline: `<ul><li>Chapter 1: Foundations & Setup</li>
<li>Chapter 2: Databases, Git & Workflow</li>
<li>Chapter 3: Modern PHP & Framework Foundations</li>
<li>Chapter 4: Frontend Foundations</li>
<li>Chapter 5: RESTful APIs & Full-Stack Integration</li>
<li>Chapter 6: Final Project & Deployment</li></ul>`,
      duration: '3 months',
      price: 350000,
      repo: 'web-development-pro-course',
    },
    {
      title: 'Web Development Next Course',
      slug: 'wdc-next',
      description:
        'An intensive 12-week program for experienced programmers ready to master the modern full-stack web development stack. Students build scalable Node.js APIs, work with PostgreSQL and MongoDB, create dynamic React interfaces, and ship full-stack Next.js applications — culminating in a real-world capstone project.',
      outline: `<ul><li>Chapter 1: Foundations</li>
<li>Chapter 2: Node.js Fundamentals</li>
<li>Chapter 3: SQL with PostgreSQL</li>
<li>Chapter 4: NoSQL with MongoDB</li>
<li>Chapter 5: RESTful APIs with Express.js</li>
<li>Chapter 6: React Essentials</li>
<li>Chapter 7: Full-Stack with Next.js & Tailwind CSS</li>
<li>Chapter 8: Capstone Project</li></ul>`,
      duration: '3 months',
      price: 350000,
      repo: 'web-development-next-course',
    },
  ];

  for (const course of list) {
    const existing = await prisma.course.findFirst({
      where: { slug: course.slug }
    });
    if (!existing) {
      await prisma.course.create({
        data: {
          slug: course.slug,
          title: course.title,
          description: course.description,
          outline: course.outline,
          duration: course.duration,
          price: course.price,
          repo: course.repo,
          active: true,
        },
      });
    }
  }
}

const generateData = async () => {
  await courses();
  await classes();
};

async function classes() {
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
          type: CLASS_TYPE.ONLINE,
          code: "WDCS-ON-1",
          name: "Web Development Starter (Online)",
          description: "Online class for web development starter course",
          startDate: new Date("2026-06-01"),
          weekdays: [4, 5],
          timeStart: "18:30",
          timeEnd: "20:30",
          price: BigInt(250_000),
        },
      ],
      2: [
        {
          courseId: 3,
          type: CLASS_TYPE.ONLINE,
          code: "WDCN-ON-1",
          name: "Web Development Next (Online)",
          description: "Online class for web development next course",
          startDate: new Date("2026-06-01"),
          weekdays: [0, 6],
          timeStart: "09:00",
          timeEnd: "11:00",
          price: BigInt(3500_00),
        },
        {
          courseId: 3,
          type: CLASS_TYPE.OFFLINE,
          code: "WDCN-IN-1",
          name: "Web Development Next (In-person)",
          description: "In-person class for web development next course",
          startDate: new Date("2026-06-01"),
          weekdays: [1, 3, 5],
          timeStart: "18:00",
          timeEnd: "20:00",
          price: BigInt(4000_00),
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
            batch: 1,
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

generateData().catch((e) => {
  console.error(e);
  process.exit(1);
});
