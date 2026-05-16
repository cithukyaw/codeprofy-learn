import { del, get, list, put } from "@vercel/blob";

export interface CourseMarkdownFile {
  path: string;
  content: string;
  title: string;
  relativePath: string;
}

const COURSE_ROOT = "courses";
const BLOB_ACCESS = (process.env.BLOB_ACCESS as "public" | "private") || "private";

function coursePrefix(slug: string) {
  return `${COURSE_ROOT}/${slug}/`;
}

function coursePathname(slug: string, relativePath: string) {
  return `${coursePrefix(slug)}${relativePath.replace(/\\/g, "/")}`;
}

function assertBlobToken() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is required for course storage");
  }
}

async function listAllBlobs(prefix: string) {
  assertBlobToken();

  const blobs: Awaited<ReturnType<typeof list>>["blobs"] = [];
  let cursor: string | undefined;

  do {
    const page = await list({ prefix, cursor });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return blobs;
}

async function streamToText(stream: ReadableStream<Uint8Array> | null) {
  if (!stream) return "";
  return new Response(stream).text();
}

export async function deleteCourseBlobs(slug: string) {
  const prefix = coursePrefix(slug);
  const blobs = await listAllBlobs(prefix);

  if (blobs.length === 0) return;

  await del(blobs.map((blob) => blob.url));
}

export async function uploadCourseFile(
  slug: string,
  relativePath: string,
  body: Buffer | string
) {
  assertBlobToken();

  await put(coursePathname(slug, relativePath), body, {
    access: BLOB_ACCESS,
    allowOverwrite: true,
    contentType: relativePath.endsWith(".md")
      ? "text/markdown; charset=utf-8"
      : undefined,
  });
}

export async function courseExistsInStorage(courseId: string) {
  try {
    const prefix = coursePrefix(courseId);
    const page = await list({ prefix, limit: 1 });
    return page.blobs.length > 0;
  } catch {
    return false;
  }
}

export async function listSyncedCourseSlugs() {
  const page = await list({ prefix: `${COURSE_ROOT}/`, mode: "folded" });

  return (page.folders ?? []).map((folder) => {
    const parts = folder.replace(/\/$/, "").split("/");
    if (parts[0] === COURSE_ROOT && parts[1]) {
      return parts[1];
    }
    return null;
  }).filter((slug): slug is string => Boolean(slug));
}

export async function getCourseMarkdownFiles(
  courseId: string
): Promise<CourseMarkdownFile[]> {
  const prefix = coursePrefix(courseId);
  const blobs = await listAllBlobs(prefix);
  const markdownBlobs = blobs.filter((blob) =>
    blob.pathname.toLowerCase().endsWith(".md")
  );

  const files = await Promise.all(
    markdownBlobs.map(async (blob) => {
      const relativePath = blob.pathname.slice(prefix.length);
      const result = await get(blob.url, { access: BLOB_ACCESS });
      const content = await streamToText(result?.stream ?? null);
      const fileName = relativePath.split("/").pop() ?? relativePath;

      return {
        path: blob.pathname,
        content,
        title: fileName.replace(/\.md$/i, ""),
        relativePath,
      };
    })
  );

  return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}
