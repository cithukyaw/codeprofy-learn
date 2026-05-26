# Dynamic Courses System

A dynamic course system that supports multiple courses with individual markdown viewers.

## Route Structure

- `/viewer/courses` - Course index page showing all available courses
- `/viewer/courses/[courseId]` - Individual course viewer (e.g., `/courses/wdc-next`, `/courses/wdc-php`)

## Features

### Course Index (`/viewer/courses`)
- Lists all available courses from the `/viewer/courses` directory
- Shows course descriptions extracted from README.md files
- Displays file counts for each course
- Clean card-based layout with navigation links

### Individual Course Viewer (`/viewer/courses/[courseId]`)
- GitHub-style markdown rendering with `@uiw/react-markdown-preview`
- Recursive file discovery within the course directory
- Navigation sidebar organized by directory structure
- Real-time search functionality
- Breadcrumb navigation showing current file path
- Back navigation to course index

## Adding New Courses

To add a new course:

1. Create a new directory in `/viewer/courses/` (e.g., `/courses/wdc-php`)
2. Add markdown files in any directory structure
3. Optionally add a `README.md` with course description
4. The course will automatically appear on the index page
5. Access via `/viewer/courses/your-course-name`

## File Structure

```
app/viewer/courses/
├── page.tsx                           # Course index
├── markdown.css                       # Shared markdown styles
├── README.md                         # This documentation
└── [courseId]/
    ├── page.tsx                      # Dynamic course page
    ├── components/
    │   └── CoursesViewer.tsx        # Course viewer component
    ├── loading.tsx                   # Loading state
    ├── error.tsx                     # Error boundary
    └── not-found.tsx                # 404 page
```

## Current Courses

- `wdc-next` - Web Development Course with Next.js
- Ready for `wdc-php` and other future courses

## Technical Details

- Uses Next.js App Router with dynamic routes
- Server-side file system reading for optimal performance
- Static generation support with `generateStaticParams`
- Proper error handling and 404 pages
- Responsive design with Tailwind CSS
