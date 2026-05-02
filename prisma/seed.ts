import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const users = async () => {
  await prisma.user.upsert({
    where: { email: 'admin@localhost.com' },
    update: {},
    create: {
      name: 'Administrator',
      full_name: 'Administrator',
      email: 'admin@localhost.com',
      role: 'admin',
    },
  });
};

const courses = async () => {
  const list = [
    {
      title: 'Web Development Starter Course',
      slug: 'wdc-starter',
      description:
        'A beginner-friendly course that takes students from programming fundamentals to building complete web applications. Over 12 weeks, students progress from basic Python programming concepts to creating interactive web applications using HTML, CSS, JavaScript, and Bootstrap — no prior experience required.',
      outline: `<h3>Course Outline</h3><ul><li>Chapter 1: Programming Foundation with Python</li>
<li>Chapter 2: Web Basics with HTML, CSS & Bootstrap</li>
<li>Chapter 3: JavaScript ES6+ & jQuery</li>
<li>Chapter 4: Final Project</li></ul>`,
      duration: '3 months',
      repo: 'web-development-starter-course',
    },
    {
      title: 'Web Development Pro Course',
      slug: 'wdc-pro',
      description:
        'A comprehensive course for students with basic HTML, CSS, and JavaScript knowledge who want to master modern full-stack web development. Over 12 weeks, students build and deploy full-stack applications using PHP, Laravel, React.js, and Tailwind CSS, following industry-standard practices.',
      outline: `<h3>Course Outline</h3><ul><li>Chapter 1: Foundations & Setup</li>
<li>Chapter 2: Databases, Git & Workflow</li>
<li>Chapter 3: Modern PHP & Framework Foundations</li>
<li>Chapter 4: Frontend Foundations</li>
<li>Chapter 5: RESTful APIs & Full-Stack Integration</li>
<li>Chapter 6: Final Project & Deployment</li></ul>`,
      duration: '3 months',
      repo: 'web-development-pro-course',
    },
    {
      title: 'Web Development Next Course',
      slug: 'wdc-next',
      description:
        'An intensive 12-week program for experienced programmers ready to master the modern full-stack web development stack. Students build scalable Node.js APIs, work with PostgreSQL and MongoDB, create dynamic React interfaces, and ship full-stack Next.js applications — culminating in a real-world capstone project.',
      outline: `<h3>Course Outline</h3><ul><li>Chapter 1: Foundations</li>
<li>Chapter 2: Node.js Fundamentals</li>
<li>Chapter 3: SQL with PostgreSQL</li>
<li>Chapter 4: NoSQL with MongoDB</li>
<li>Chapter 5: RESTful APIs with Express.js</li>
<li>Chapter 6: React Essentials</li>
<li>Chapter 7: Full-Stack with Next.js & Tailwind CSS</li>
<li>Chapter 8: Capstone Project</li></ul>`,
      duration: '3 months',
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
          repo: course.repo,
          active: true,
        },
      });
    }
  }
};

const seed = async () => {
  await users();
  await courses();
};

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
