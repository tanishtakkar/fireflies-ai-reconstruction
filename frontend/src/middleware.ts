import { NextResponse, type NextRequest } from "next/server";

const BACKEND_INTERNAL_URL =
  process.env.BACKEND_INTERNAL_URL?.replace(/\/+$/, "") ?? "http://127.0.0.1:8000";

const SESSION_COOKIE_NAME = "ff_session";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/meetings",
  "/tasks",
  "/daily-brief",
  "/meeting-prep",
  "/scheduler",
  "/email-assistant",
  "/slack-assistant",
  "/ai-skills",
  "/voice-agents",
  "/integrations",
  "/settings",
  "/analytics",
  "/plan",
  "/onboarding",
];

function isProtectedWorkspacePath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function redirectToLogin(request: NextRequest, clearCookie = false): NextResponse {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/auth/login";
  const nextPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  loginUrl.searchParams.set("next", nextPath);
  const res = NextResponse.redirect(loginUrl);
  if (clearCookie) {
    res.cookies.delete(SESSION_COOKIE_NAME);
  }
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const requiresAdmin = isAdminPath(pathname);
  const requiresAuth = requiresAdmin || isProtectedWorkspacePath(pathname);
  if (!requiresAuth) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) {
    return redirectToLogin(request);
  }

  // Server-side verification against FastAPI auth_sessions (forged/expired cookies fail closed)
  try {
    const verifyRes = await fetch(`${BACKEND_INTERNAL_URL}/api/v1/auth/session`, {
      method: "GET",
      headers: {
        Cookie: `${SESSION_COOKIE_NAME}=${sessionCookie}`,
      },
      cache: "no-store",
    });

    if (!verifyRes.ok) {
      return redirectToLogin(request, true);
    }

    if (requiresAdmin) {
      const principal = (await verifyRes.json()) as { role?: string };
      if (principal.role !== "admin") {
        return new NextResponse("Forbidden: administrator privileges required.", {
          status: 403,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    }

    return NextResponse.next();
  } catch {
    // Fail closed if auth backend is unreachable
    return redirectToLogin(request);
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/meetings/:path*",
    "/tasks/:path*",
    "/daily-brief/:path*",
    "/meeting-prep/:path*",
    "/scheduler/:path*",
    "/email-assistant/:path*",
    "/slack-assistant/:path*",
    "/ai-skills/:path*",
    "/voice-agents/:path*",
    "/integrations/:path*",
    "/settings/:path*",
    "/analytics/:path*",
    "/plan/:path*",
    "/onboarding/:path*",
    "/admin/:path*",
  ],
};
