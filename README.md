# CodeProfy Learn

A modern learning management platform built with Next.js for managing courses, classes, and student admissions.

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org) with Turbopack
- **UI:** React 19, Tailwind CSS 4
- **Database:** PostgreSQL with [Prisma ORM](https://prisma.io)
- **Auth:** [NextAuth v5](https://authjs.dev) with Google OAuth
- **Runtime:** [Bun](https://bun.sh)

## Features

- **Course Management** – Create and manage courses with descriptions, outlines, and GitHub repo links
- **Class Scheduling** – Organize classes with start/end dates, times, and pricing
- **Student Admissions** – Track student enrollments in specific classes
- **User Roles** – Admin and Student role-based access
- **Course Content** – Markdown-rendered course materials with syntax highlighting

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed
- PostgreSQL database
- Google OAuth credentials
- GitHub token (for course downloader)
- Vercel blob storage token (for course content storage)

### Setup

1. Clone the repository and install dependencies:
```bash
bun install
```

2. Copy environment variables and configure:
```bash
cp env.example .env
```

3. Set up the database:
```bash
# Run migrations
bunx prisma migrate dev

# Seed initial data (optional)
bun seed

# Create admin credentials
bun admin:credentials --email admin@yourschool.com --password "YourStrongPassword!"
```

4. Set up courses
```bash
bun courses
```

5. Start the development server:
```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Environment Variables

| Variable             | Description                            |
|---------------------------------|----------------------------------------|
| `DATABASE_URL`       | PostgreSQL connection string           |
| `AUTH_SECRET`        | NextAuth secret key                    |
| `AUTH_GOOGLE_ID`     | Google OAuth client ID                 |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret             |
| `ADMIN_AUTH_SECRET`  | NextAuth secret key for admin          |
| `GITHUB_TOKEN`       | GitHub personal access token           |
| `REPO_OWNER`         | GitHub repository owner                |
| `GIT_BRANCH`         | Default Git branch (default: `master`) |
| `BLOB_READ_WRITE_TOKEN`         | Vercel blob storage token |

## Scripts

| Command                 | Description                              |
|-------------------------|------------------------------------------|
| `bun dev`               | Start development server with Turbopack  |
| `bun run build`         | Build for production                     |
| `bun seed`              | Seed database with initial data          |
| `bun admin:credentials` | Create admin credentials                 |
| `bun courses`           | Download/sync course content from GitHub |
| `bun data:dummy`        | Generate dummy courses and classes       |

## Project Structure

```
app/              # Next.js App Router pages
  (main)/         # Main layout group
  api/            # API routes (auth, hello)
  login/          # Login page
components/       # React components
lib/              # Utilities (auth, prisma)
prisma/           # Database schema & migrations
scripts/          # Command scripts
public/           # Static assets
```

## Database Schema

- **User** – Students and admins with profile fields
- **Course** – Course catalog with metadata and GitHub repo links
- **Class** – Scheduled course instances with dates/times
- **Admission** – Student enrollments linking users to classes
- **Account/Session** – NextAuth authentication tables

### Schema Update

After updating `schema.prisma`, run the following commands:

```bash
# create migration and run at once
bunx prisma migrate dev --name <file_name>

# create migration and run separately
bunx prisma migrate dev --create-only --name <file_name>
bunx prisma migrate dev
```

## Deployment

Deploy on [Vercel](https://vercel.com/new) or any platform supporting Next.js:

1. Set environment variables in your hosting platform
2. Run database migrations: `bunx prisma migrate deploy`
3. Build: `bun run build`
4. Start: `bun start`

## Live Deployment

- **Website**: https://learn.codeprofy.com
- **Next.js**: Vercel + Vercel Blob Storage
- **PostgreSQL**: Supabase

---

Built with [create-next-app](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
