import {Octokit} from "octokit";
import AdmZip from "adm-zip";
import {existsSync, mkdirSync, rmSync, writeFileSync} from "fs";
import {dirname, join} from "path";
import {config} from "dotenv";
import prisma from "@/lib/prisma";

config({ path: join(dirname(__dirname), ".env") });

interface RepoOptions {
  owner: string;
  repo: string;
  branch: string;
}

async function downloadRepo({ owner, repo, branch }: RepoOptions, slug: string) {
  const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
  const destination = join(dirname(__dirname), "courses");

  console.log(`Downloading ${owner}/${repo} (branch: ${branch})...`);

  const response = await octokit.request("GET /repos/{owner}/{repo}/zipball/{ref}", {
    owner,
    repo,
    ref: branch,
  });

  const tarballUrl = response.url;
  const tempZip = join(dirname(__dirname), "temp.zip");

  const downloaded = await fetch(tarballUrl);
  if (!downloaded.ok) {
    throw new Error(`Failed to download: ${downloaded.status}`);
  }

  const blob = await downloaded.arrayBuffer();
  writeFileSync(tempZip, Buffer.from(blob));

  const extractPath = join(destination, slug);
  if (existsSync(extractPath)) {
    rmSync(extractPath, { recursive: true });
  }
  mkdirSync(extractPath, { recursive: true });

  const zip = new AdmZip(tempZip);
  const zipEntries = zip.getEntries();
  const rootFolder = zipEntries[0].entryName;

  for (const entry of zipEntries) {
    const relativePath = entry.entryName.substring(rootFolder.length);
    if (relativePath && !entry.entryName.endsWith("/")) {
      const outputPath = join(extractPath, relativePath);
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, entry.getData());
    }
  }

  rmSync(tempZip);
  console.log(`Extracted to ${extractPath}`);
}

async function getCourses() {
  return prisma.course.findMany({
    where: {
      active: true,
      deletedAt: null,
      repo: {
        not: null,
      },
    },
    orderBy: { createdAt: "asc" },
    select: {
      slug: true,
      repo: true,
    }
  });
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.REPO_OWNER;
  const branch = process.env.GIT_BRANCH || "master";

  if (!token) {
    throw new Error("GITHUB_TOKEN is required");
  }
  if (!owner) {
    throw new Error("REPO_OWNER is required");
  }

  const courses = await getCourses();

  for (const course of courses) {
    if (course.repo && course.slug) {
      await downloadRepo({ owner, repo: course.repo, branch}, course.slug);
    }
  }

  console.log("Done!");
}

main().catch(console.error);
