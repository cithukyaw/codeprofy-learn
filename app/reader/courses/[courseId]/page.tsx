import { promises as fs } from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import CoursesViewer from './components/CoursesViewer';

interface MarkdownFile {
  path: string;
  content: string;
  title: string;
  relativePath: string;
}

interface PageProps {
  params: Promise<{ courseId: string }>;
}

async function getMarkdownFiles(dir: string, baseDir: string = dir): Promise<MarkdownFile[]> {
  const files: MarkdownFile[] = [];

  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        const subFiles = await getMarkdownFiles(fullPath, baseDir);
        files.push(...subFiles);
      } else if (entry.name.endsWith('.md')) {
        const content = await fs.readFile(fullPath, 'utf-8');
        const relativePath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
        const title = entry.name.replace('.md', '');

        files.push({
          path: fullPath,
          content,
          title,
          relativePath
        });
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error);
  }

  return files;
}

async function courseExists(courseId: string): Promise<boolean> {
  try {
    const coursePath = path.join(process.cwd(), 'courses', courseId);
    const stat = await fs.stat(coursePath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

export default async function CoursePage({ params }: PageProps) {
  const { courseId } = await params;

  // Check if course exists
  if (!(await courseExists(courseId))) {
    notFound();
  }

  const courseDir = path.join(process.cwd(), 'courses', courseId);
  const markdownFiles = await getMarkdownFiles(courseDir);

  return (
    <div className="min-h-screen">
      <CoursesViewer files={markdownFiles} courseId={courseId} />
    </div>
  );
}

export async function generateStaticParams() {
  try {
    const coursesDir = path.join(process.cwd(), 'courses');
    const entries = await fs.readdir(coursesDir, { withFileTypes: true });

    return entries
      .filter(entry => entry.isDirectory())
      .map(entry => ({
        courseId: entry.name,
      }));
  } catch {
    return [];
  }
}
