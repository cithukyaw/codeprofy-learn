import {type NextRequest, NextResponse} from "next/server";
import NextAuth from "next-auth";
import adminAuthConfig from "@/lib/admin-auth.config";
import studentAuthConfig from "@/lib/auth.config";
import {ADMIN_PATH} from "@/lib/constants";

/**
 * Two isolated NextAuth instances (Edge-safe configs only):
 *   adminAuth  → reads the "admin-session-token" cookie (signed with ADMIN_AUTH_SECRET)
 *   studentAuth → reads the default "authjs.session-token" cookie (signed with AUTH_SECRET)
 */
const { auth: adminAuth }   = NextAuth(adminAuthConfig);
const { auth: studentAuth } = NextAuth(studentAuthConfig);

// ── Admin route handler ────────────────────────────────────────────────────────
const withAdminAuth = adminAuth(async (req) => {
  const { pathname } = req.nextUrl;
  const isLoginPage  = pathname === `/${ADMIN_PATH}login`;

  // Already authenticated → bounce away from the login page
  if (req.auth && isLoginPage) {
    return NextResponse.redirect(new URL(`/${ADMIN_PATH}admissions`, req.url));
  }

  // Not authenticated → redirect to login, preserving the intended destination
  if (!req.auth && !isLoginPage) {
    const loginUrl = new URL(`/${ADMIN_PATH}login`, req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

// ── Student route handler ──────────────────────────────────────────────────────
const withStudentAuth = studentAuth(async (req) => {
  const { pathname } = req.nextUrl;

  // Public routes — always allow through
  if (
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/courses") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname === "/logo.png" ||
    pathname === "/logo_white.png" || /\.(?:png|jpe?g|gif|svg|webp|ico)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Unauthenticated → redirect to student login
  if (!req.auth) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

const withViewerAuth = adminAuth(async (req) => {
  // Admins may open course previews without a student session.
  if (req.auth?.user) {
    return NextResponse.next();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return withStudentAuth(req, {} as any);
});

// ── Main proxy ─────────────────────────────────────────────────────────────────
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // All /adminer/* paths → admin session cookie
  if (pathname.startsWith(`/${ADMIN_PATH}`.substring(0, ADMIN_PATH.length - 1))) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return withAdminAuth(req, {} as any);
  }

  // Everything else → student session cookie
  // Admins may open course previews without a student session.
  if (pathname.startsWith("/viewer/courses/")) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return withViewerAuth(req, {} as any);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return withStudentAuth(req, {} as any);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
