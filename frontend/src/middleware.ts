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

function applyNoStoreHeaders(res: NextResponse): NextResponse {
  res.headers.set("Cache-Control", "private, no-store, max-age=0, must-revalidate");
  res.headers.set("Pragma", "no-cache");
  res.headers.set("Expires", "0");
  return res;
}

function redirectToLanding(request: NextRequest, clearCookie = false): NextResponse {
  const landingUrl = request.nextUrl.clone();
  landingUrl.pathname = "/";
  landingUrl.search = "";
  const res = NextResponse.redirect(landingUrl);
  if (clearCookie) {
    res.cookies.delete(SESSION_COOKIE_NAME);
  }
  return applyNoStoreHeaders(res);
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
    return redirectToLanding(request);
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
      return redirectToLanding(request, true);
    }

    if (requiresAdmin) {
      const principal = (await verifyRes.json()) as { role?: string };
      if (principal.role !== "admin") {
        const forbidden = new NextResponse("Forbidden: administrator privileges required.", {
          status: 403,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
        return applyNoStoreHeaders(forbidden);
      }
    }

    return applyNoStoreHeaders(NextResponse.next());
  } catch {
    // Fail closed if auth backend is unreachable
    return redirectToLanding(request);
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
