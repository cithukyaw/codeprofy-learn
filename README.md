# Devgency School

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
bun run seed
```

4. Set up courses
```bash
bun run courses
```

5. Start the development server:
```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Environment Variables

| Variable             | Description                            |
|----------------------|----------------------------------------|
| `DATABASE_URL`       | PostgreSQL connection string           |
| `AUTH_SECRET`        | NextAuth secret key                    |
| `AUTH_GOOGLE_ID`     | Google OAuth client ID                 |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret             |
| `GITHUB_TOKEN`       | GitHub personal access token           |
| `REPO_OWNER`         | GitHub repository owner                |
| `GIT_BRANCH`         | Default Git branch (default: `master`) |

## Scripts

| Command           | Description                              |
|-------------------|------------------------------------------|
| `bun dev`         | Start development server with Turbopack  |
| `bun run build`   | Build for production                     |
| `bun run seed`    | Seed database with initial data          |
| `bun run courses` | Download/sync course content from GitHub |

## Project Structure

```
app/              # Next.js App Router pages
  (main)/         # Main layout group
  api/            # API routes (auth, hello)
  login/          # Login page
components/       # React components
lib/              # Utilities (auth, prisma)
prisma/           # Database schema & migrations
scripts/          # Course downloader utility
public/           # Static assets
```

## Database Schema

- **User** – Students and admins with profile fields
- **Course** – Course catalog with metadata and GitHub repo links
- **Class** – Scheduled course instances with dates/times
- **Admission** – Student enrollments linking users to classes
- **Account/Session** – NextAuth authentication tables

## Deployment

Deploy on [Vercel](https://vercel.com/new) or any platform supporting Next.js:

1. Set environment variables in your hosting platform
2. Run database migrations: `bunx prisma migrate deploy`
3. Build: `bun run build`
4. Start: `bun start`

---

Built with [create-next-app](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
