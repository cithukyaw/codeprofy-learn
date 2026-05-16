// TODO: This file may be moved to /services later
import {Octokit} from "octokit";
import AdmZip from "adm-zip";
import prisma from "@/lib/prisma";
import {deleteCourseBlobs, uploadCourseFile} from "@/lib/course-storage";

export interface RepoOptions {
  owner: string;
  repo: string;
  branch: string;
}

export async function downloadCourseRepo({owner, repo, branch}: RepoOptions, slug: string) {
  const octokit = new Octokit({auth: process.env.GITHUB_TOKEN});

  const response = await octokit.request(
    "GET /repos/{owner}/{repo}/zipball/{ref}",
    { owner, repo, ref: branch }
  );

  const tarballUrl = response.url;
  const downloaded = await fetch(tarballUrl);
  if (!downloaded.ok) {
    throw new Error(`Failed to download: ${downloaded.status}`);
  }

  const archive = Buffer.from(await downloaded.arrayBuffer());
  const zip = new AdmZip(archive);
  const zipEntries = zip.getEntries();
  const rootFolder = zipEntries[0]?.entryName;

  if (!rootFolder) {
    throw new Error(`Archive for ${repo} is empty`);
  }

  await deleteCourseBlobs(slug);

  for (const entry of zipEntries) {
    const relativePath = entry.entryName.substring(rootFolder.length);
    if (!relativePath || entry.isDirectory) continue;

    await uploadCourseFile(slug, relativePath, entry.getData());
  }
}

export async function getCoursesToSync() {
  return prisma.course.findMany({
    where: {
      active: true,
      deletedAt: null,
      repo: { not: null },
    },
    orderBy: { createdAt: "asc" },
    select: { slug: true, repo: true },
  });
}

export async function syncAllCourseContents() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.REPO_OWNER;
  const branch = process.env.GIT_BRANCH || "master";

  if (!token) {
    throw new Error("GITHUB_TOKEN is required");
  }
  if (!owner) {
    throw new Error("REPO_OWNER is required");
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is required");
  }

  const courses = await getCoursesToSync();
  let synced = 0;

  for (const course of courses) {
    if (course.repo && course.slug) {
      await downloadCourseRepo({ owner, repo: course.repo, branch }, course.slug);
      synced++;
    }
  }

  return { synced };
}
